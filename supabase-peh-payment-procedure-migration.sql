-- PEH payment verification hardening.
-- Run in Supabase SQL Editor before enabling the payment interface.
-- Preserves existing payment records and existing RLS policies.

begin;

-- Normalize the supported workflow statuses. Remove only CHECK constraints
-- that explicitly constrain payment_status, then install the PEH workflow set.
do $$
declare c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.peh_payments'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%payment_status%'
  loop
    execute format('alter table public.peh_payments drop constraint %I', c.conname);
  end loop;
end $$;

do $peh$
declare
  v_statuses text[];
begin
  select coalesce(array_agg(distinct payment_status), array[]::text[])
    into v_statuses
  from public.peh_payments;

  v_statuses := array(
    select distinct x
    from unnest(v_statuses || array['submitted', 'verified', 'rejected']::text[]) as t(x)
  );

  execute format(
    'alter table public.peh_payments add constraint peh_payments_status_check check (payment_status = any (%L::text[]))',
    v_statuses::text
  );
end $peh$;

-- A client may only create a payment for their own order, and the quoted
-- amount/currency are copied from the order, not trusted from the browser.
create or replace function public.peh_submit_payment(
  p_order_id uuid,
  p_payment_method text,
  p_payment_reference text default null,
  p_proof_file_path text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_order public.orders%rowtype;
  v_method public.peh_payment_settings%rowtype;
  v_payment_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id and user_id = v_user_id
  for update;

  if not found then raise exception 'Order not found'; end if;
  if v_order.status not in ('quoted', 'awaiting_payment') then
    raise exception 'This order is not awaiting payment';
  end if;
  if v_order.quote_amount is null or v_order.quote_amount <= 0 then
    raise exception 'A valid quotation is required before payment';
  end if;

  select * into v_method
  from public.peh_payment_settings
  where payment_method = p_payment_method and enabled = true;

  if not found then raise exception 'Payment method is unavailable'; end if;

  if exists (
    select 1 from public.peh_payments p
    where p.order_id = p_order_id
      and p.payment_status in ('submitted', 'verified')
  ) then
    raise exception 'A payment has already been submitted for this order';
  end if;

  insert into public.peh_payments (
    order_id, user_id, payment_method, payment_amount, currency,
    payment_reference, proof_file_path, payment_status,
    quoted_amount, quoted_currency
  ) values (
    p_order_id, v_user_id, p_payment_method, v_order.quote_amount,
    v_order.requested_currency, nullif(trim(p_payment_reference), ''),
    p_proof_file_path, 'submitted', v_order.quote_amount,
    v_order.requested_currency
  )
  returning id into v_payment_id;

  update public.orders set status = 'awaiting_payment'
  where id = p_order_id and user_id = v_user_id;

  return v_payment_id;
end;
$$;

revoke all on function public.peh_submit_payment(uuid, text, text, text) from public, anon;
grant execute on function public.peh_submit_payment(uuid, text, text, text) to authenticated;

-- Atomic administrator approval/rejection. Order becomes paid only in the
-- same transaction that verifies the payment.
create or replace function public.peh_admin_review_payment(
  p_payment_id uuid,
  p_decision text,
  p_admin_notes text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_payment public.peh_payments%rowtype;
begin
  if auth.uid() is null or not exists (
    select 1 from public.peh_admins a where a.user_id = auth.uid()
  ) then
    raise exception 'Administrator access required';
  end if;

  if p_decision not in ('verified', 'rejected') then
    raise exception 'Invalid payment decision';
  end if;

  select * into v_payment
  from public.peh_payments
  where id = p_payment_id
  for update;

  if not found then raise exception 'Payment not found'; end if;
  if v_payment.payment_status <> 'submitted' then
    raise exception 'Payment has already been reviewed';
  end if;

  update public.peh_payments
  set payment_status = p_decision,
      verified_by = auth.uid(),
      verified_at = now(),
      admin_notes = nullif(trim(p_admin_notes), ''),
      updated_at = now()
  where id = p_payment_id;

  if p_decision = 'verified' then
    update public.orders set status = 'paid'
    where id = v_payment.order_id
      and user_id = v_payment.user_id
      and status in ('quoted', 'awaiting_payment');
    if not found then
      raise exception 'Payment recorded but order could not transition to paid';
    end if;
  end if;
end;
$$;

revoke all on function public.peh_admin_review_payment(uuid, text, text) from public, anon;
grant execute on function public.peh_admin_review_payment(uuid, text, text) to authenticated;

-- Seed the two agreed PEH methods as disabled placeholders.
-- An administrator must enter/confirm beneficiary details before enabling.
insert into public.peh_payment_settings
  (payment_method, enabled, display_name, instructions, supported_currencies)
values
  ('sepa_transfer', false, 'EUR / SEPA Bank Transfer',
   'PEH administrator: enter verified SEPA beneficiary and bank instructions before enabling this method.',
   array['EUR']::text[]),
  ('wise_bank_transfer', false, 'Wise-to-Grey EUR Transfer',
   'PEH administrator: enter verified Grey EUR receiving-account instructions before enabling this method.',
   array['EUR']::text[])
on conflict (payment_method) do update
set display_name = excluded.display_name,
    instructions = excluded.instructions,
    supported_currencies = excluded.supported_currencies;

commit;
