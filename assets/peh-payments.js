/* PEH payments: client submissions and administrator verification.
 * Uses the existing Supabase client, RLS policies and private peh-order-files bucket.
 * No card data is collected and no payment provider is called.
 */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  let currentUser = null;
  const APPROVED_PAYMENT_METHODS = ["sepa_transfer", "wise_bank_transfer"];
  let settings = [];
  let busy = false;

  function node(tag, attrs = {}, text = "") {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === "class") el.className = v;
      else if (k === "dataset") Object.assign(el.dataset, v);
      else el.setAttribute(k, v);
    });
    if (text) el.textContent = text;
    return el;
  }
  function message(el, text, error = false) {
    el.textContent = text;
    el.className = "form-status " + (error ? "feedback-error" : "feedback-success");
  }
  function safeName(name) {
    return String(name || "payment-proof").replace(/[^a-zA-Z0-9._-]/g, "_").slice(-100);
  }
  function addClientPanel() {
    const orders = $("ordersPanel");
    if (!orders || $("pehClientPayments")) return;
    const panel = node("section", { id: "pehClientPayments", class: "panel" });
    panel.append(node("h3", {}, "Payments"));
    panel.append(node("p", { class: "muted" }, "Pay only against an approved PEH quotation. Your assignment starts after PEH verifies receipt of funds."));
    panel.append(node("div", { id: "pehClientPaymentList" }, "Sign in to view payment options."));
    orders.insertAdjacentElement("afterend", panel);
  }
  async function loadClientPayments() {
    if (!window.supabase && typeof supabase === "undefined") return;
    if (typeof supabase === "undefined" || !supabase || !currentUser) return;
    addClientPanel();
    const host = $("pehClientPaymentList");
    if (!host) return;
    host.replaceChildren(node("p", {}, "Loading payment options…"));
    const [{ data: orders, error: orderError }, { data: payments, error: paymentError }, { data: methods, error: methodError }] = await Promise.all([
      supabase.from("orders").select("id,service,status,quote_amount,requested_currency,created_at").eq("user_id", currentUser.id).in("status", ["quoted", "awaiting_payment"]).order("created_at", { ascending: false }),
      supabase.from("peh_payments").select("id,order_id,payment_method,payment_amount,currency,payment_status,created_at").eq("user_id", currentUser.id).order("created_at", { ascending: false }),
      supabase.from("peh_payment_settings").select("payment_method,display_name,instructions,account_holder,bank_name,iban,bic_swift,payment_link_url,supported_currencies").eq("enabled", true)
    ]);
    if (orderError || paymentError || methodError) {
      host.replaceChildren(node("p", { class: "form-status feedback-error" }, "Payment information could not be loaded. Please contact PEH support."));
      return;
    }
    settings = (methods || []).filter(m => APPROVED_PAYMENT_METHODS.includes(m.payment_method));
    host.replaceChildren();
    if (!orders?.length) {
      host.append(node("p", {}, "There are no quotations awaiting payment. When PEH issues a quotation, the payment options will appear here."));
    } else {
      orders.forEach(order => {
        const card = node("article", { class: "screen-line" });
        const heading = node("strong", {}, order.service || "PEH order");
        const quote = node("p", { class: "muted" }, "Quotation: " + order.requested_currency + " " + Number(order.quote_amount).toFixed(2) + " · " + order.status.replaceAll("_", " "));
        card.append(heading, quote);
        const existing = (payments || []).filter(p => p.order_id === order.id);
        existing.forEach(p => card.append(node("p", { class: "muted" }, "Payment submitted: " + p.payment_method + " · " + p.payment_status)));
        if (!existing.some(p => ["submitted", "pending", "verified"].includes(p.payment_status))) {
          if (!settings.some(m => !Array.isArray(m.supported_currencies) || m.supported_currencies.length === 0 || m.supported_currencies.includes(order.requested_currency))) {
            card.append(node("p", { class: "form-status feedback-error" }, "No enabled PEH payment method currently supports " + order.requested_currency + ". Please contact PEH administration."));
            host.append(card);
            return;
          }
          const form = node("form", { class: "peh-payment-form" });
          const eligibleMethods = settings.filter(m =>
            !Array.isArray(m.supported_currencies) || m.supported_currencies.length === 0 ||
            m.supported_currencies.includes(order.requested_currency)
          );
          const methodLabel = node("label", {}, "Payment method");
          const methodSelect = node("select", { required: "required" });
          methodSelect.append(node("option", { value: "" }, "Choose a payment method"));
          eligibleMethods.forEach(m => methodSelect.append(node("option", { value: m.payment_method }, m.display_name)));
          methodLabel.append(methodSelect);
          const instruction = node("div", { class: "form-status", "aria-live": "polite" }, "Select a payment method to view its instructions.");
          methodSelect.addEventListener("change", () => {
            const selected = settings.find(m => m.payment_method === methodSelect.value);
            instruction.replaceChildren();
            if (!selected) { instruction.textContent = "Select a payment method to view its instructions."; return; }
            instruction.append(node("p", {}, selected.instructions || "Follow the receiving details below."));
            [["Account holder", selected.account_holder], ["Bank", selected.bank_name], ["IBAN", selected.iban], ["BIC / SWIFT", selected.bic_swift]].forEach(([label, value]) => {
              if (value) instruction.append(node("p", {}, label + ": " + value));
            });
            if (selected.payment_link_url) {
              const link = node("a", { href: selected.payment_link_url, target: "_blank", rel: "noopener noreferrer" }, "Open payment instructions");
              instruction.append(link);
            }
          });
          const refLabel = node("label", {}, "Transfer reference");
          const refInput = node("input", { type: "text", maxlength: "160", placeholder: "Bank or Wise transaction reference" });
          refLabel.append(refInput);
          const proofLabel = node("label", {}, "Payment receipt (PDF, JPG or PNG; max 10 MB)");
          const proof = node("input", { type: "file", accept: ".pdf,.jpg,.jpeg,.png" });
          proofLabel.append(proof);
          const submit = node("button", { type: "submit", class: "button primary" }, "Submit payment for verification");
          const status = node("p", { class: "form-status", role: "status" });
          form.append(methodLabel, instruction, refLabel, proofLabel, submit, status);
          form.addEventListener("submit", async e => {
            e.preventDefault();
            if (busy) return;
            const method = settings.find(m => m.payment_method === methodSelect.value);
            if (!method) return message(status, "Choose an enabled payment method.", true);
            const file = proof.files?.[0];
            if (file && (file.size > 10 * 1024 * 1024 || !["application/pdf", "image/jpeg", "image/png"].includes(file.type))) return message(status, "Choose a PDF, JPG or PNG file no larger than 10 MB.", true);
            busy = true; submit.disabled = true;
            let proofPath = null;
            try {
              if (file) {
                proofPath = currentUser.id + "/" + order.id + "/" + crypto.randomUUID() + "-" + safeName(file.name);
                const { error: uploadError } = await supabase.storage.from("peh-order-files").upload(proofPath, file, { contentType: file.type, upsert: false });
                if (uploadError) throw uploadError;
              }
              const { error: submitError } = await supabase.rpc("peh_submit_payment", {
                p_order_id: order.id,
                p_payment_method: method.payment_method,
                p_payment_reference: refInput.value.trim() || null,
                p_proof_file_path: proofPath
              });
              if (submitError) {
                if (proofPath) await supabase.storage.from("peh-order-files").remove([proofPath]);
                throw submitError;
              }
              message(status, "Your payment details have been submitted. PEH will verify receipt before work begins.");
              await loadClientPayments();
            } catch (err) {
              message(status, "Payment submission failed: " + (err?.message || "Please contact PEH support."), true);
            } finally { busy = false; submit.disabled = false; }
          });
          card.append(form);
        }
        host.append(card);
      });
    }
  }
  async function loadAdminPayments() {
    if (typeof supabase === "undefined" || !supabase || !currentAdmin) return;
    const host = $("pehAdminPayments");
    if (!host) return;
    const { data: payments, error } = await supabase.from("peh_payments").select("*").order("created_at", { ascending: false }).limit(100);
    if (error) { host.textContent = "Unable to load payment submissions: " + error.message; return; }
    host.replaceChildren();
    const pending = (payments || []).filter(p => p.payment_status === "submitted");
    if (!pending.length) { host.append(node("p", {}, "There are no submitted payments awaiting verification.")); return; }
    const orderIds = [...new Set(pending.map(p => p.order_id))];
    const { data: orders } = await supabase.from("orders").select("id,service,contact_email,quote_amount,requested_currency,status").in("id", orderIds);
    const byId = new Map((orders || []).map(o => [o.id, o]));
    for (const p of pending) {
      const order = byId.get(p.order_id);
      const card = node("article", { class: "admin-order" });
      card.append(node("h4", {}, (order?.service || "PEH order") + " · " + p.currency + " " + Number(p.payment_amount).toFixed(2)));
      card.append(node("p", { class: "muted" }, "Client: " + (order?.contact_email || p.user_id) + " · Method: " + p.payment_method + " · Reference: " + (p.payment_reference || "Not supplied")));
      if (p.proof_file_path) {
        const proofButton = node("button", { type: "button", class: "button secondary" }, "View payment receipt");
        proofButton.addEventListener("click", async () => {
          const { data, error: signedError } = await supabase.storage.from("peh-order-files").createSignedUrl(p.proof_file_path, 120);
          if (signedError) return alert("Could not open receipt: " + signedError.message);
          window.open(data.signedUrl, "_blank", "noopener,noreferrer");
        });
        card.append(proofButton);
      }
      const notes = node("textarea", { rows: "2", maxlength: "1000", placeholder: "Internal verification notes (optional)" });
      const actions = node("div", { class: "button-row" });
      const approve = node("button", { type: "button", class: "button primary" }, "Verify funds received");
      const reject = node("button", { type: "button", class: "button secondary" }, "Reject submission");
      const status = node("p", { class: "form-status", role: "status" });
      approve.addEventListener("click", async () => {
        if (!confirm("Confirm that the funds have arrived in the PEH receiving account and match this order?")) return;
        approve.disabled = reject.disabled = true;
        const { error: reviewError } = await supabase.rpc("peh_admin_review_payment", {
          p_payment_id: p.id, p_decision: "verified", p_admin_notes: notes.value.trim() || null
        });
        if (reviewError) { message(status, "Verification failed: " + reviewError.message, true); approve.disabled = reject.disabled = false; return; }
        message(status, "Payment verified and order marked paid.");
        await loadAdminPayments();
        if (typeof loadAdmin === "function") await loadAdmin();
      });
      reject.addEventListener("click", async () => {
        const reason = notes.value.trim();
        if (!reason) return message(status, "Enter a reason before rejecting this submission.", true);
        approve.disabled = reject.disabled = true;
        const { error: reviewError } = await supabase.rpc("peh_admin_review_payment", {
          p_payment_id: p.id, p_decision: "rejected", p_admin_notes: reason
        });
        if (reviewError) { message(status, "Rejection failed: " + reviewError.message, true); approve.disabled = reject.disabled = false; return; }
        message(status, "Payment submission rejected.");
        await loadAdminPayments();
      });
      actions.append(approve, reject);
      card.append(notes, actions, status);
      host.append(card);
    }
  }
  async function loadAdminPaymentSettings() {
    if (typeof supabase === "undefined" || !supabase || !currentAdmin) return;
    const host = $("pehAdminPaymentSettings");
    if (!host) return;
    const { data: rows, error } = await supabase.from("peh_payment_settings").select("payment_method,enabled,display_name,instructions,account_holder,bank_name,iban,bic_swift,payment_link_url,supported_currencies").in("payment_method", APPROVED_PAYMENT_METHODS).order("display_name");
    if (error) { host.textContent = "Unable to load payment settings: " + error.message; return; }
    host.replaceChildren();
    (rows || []).forEach(row => {
      const form = node("form", { class: "peh-payment-form" });
      const title = node("h4", {}, row.display_name + " (" + row.payment_method + ")");
      const enabledLabel = node("label", { class: "check" }, "Enabled for clients");
      const enabled = node("input", { type: "checkbox" });
      enabled.checked = Boolean(row.enabled);
      enabledLabel.prepend(enabled);
      const fields = [
        ["Display name", "display_name", row.display_name, "text"],
        ["Instructions", "instructions", row.instructions || "", "textarea"],
        ["Account holder", "account_holder", row.account_holder || "", "text"],
        ["Bank name", "bank_name", row.bank_name || "", "text"],
        ["IBAN", "iban", row.iban || "", "text"],
        ["BIC / SWIFT", "bic_swift", row.bic_swift || "", "text"],
        ["Payment link URL (optional)", "payment_link_url", row.payment_link_url || "", "url"],
        ["Supported currencies (comma-separated)", "supported_currencies", (row.supported_currencies || []).join(", "), "text"]
      ];
      const controls = {};
      fields.forEach(([label, key, value, type]) => {
        const wrap = node("label", {}, label);
        const input = type === "textarea" ? node("textarea", { rows: "3", maxlength: "2000" }) : node("input", { type, maxlength: "500" });
        input.value = value;
        controls[key] = input;
        wrap.append(input);
        form.append(wrap);
      });
      const save = node("button", { type: "submit", class: "button primary" }, "Save payment method");
      const status = node("p", { class: "form-status", role: "status" });
      form.prepend(title, enabledLabel);
      form.append(save, status);
      form.addEventListener("submit", async e => {
        e.preventDefault();
        save.disabled = true;
        const currencies = controls.supported_currencies.value.split(",").map(x => x.trim().toUpperCase()).filter(Boolean);
        if (currencies.some(x => !/^[A-Z]{3}$/.test(x))) {
          message(status, "Enter currency codes such as EUR, USD, or GBP.", true);
          save.disabled = false;
          return;
        }
        const patch = {
          enabled: enabled.checked,
          display_name: controls.display_name.value.trim(),
          instructions: controls.instructions.value.trim() || null,
          account_holder: controls.account_holder.value.trim() || null,
          bank_name: controls.bank_name.value.trim() || null,
          iban: controls.iban.value.trim() || null,
          bic_swift: controls.bic_swift.value.trim() || null,
          payment_link_url: controls.payment_link_url.value.trim() || null,
          supported_currencies: currencies,
          updated_by: currentUser?.id || null,
          updated_at: new Date().toISOString()
        };
        const { error: saveError } = await supabase.from("peh_payment_settings").update(patch).eq("payment_method", row.payment_method);
        if (saveError) message(status, "Could not save settings: " + saveError.message, true);
        else {
          message(status, "Payment method settings saved.");
          await loadClientPayments();
        }
        save.disabled = false;
      });
      host.append(form);
    });
    if (!rows?.length) host.append(node("p", {}, "No payment methods have been configured yet. Add the approved SEPA and Wise-to-Grey methods in Supabase before enabling client payments."));
  }
  async function refresh() {
    if (typeof supabase === "undefined" || !supabase) return;
    const { data: { user } } = await supabase.auth.getUser();
    currentUser = user || null;
    currentAdmin = false;
    if (currentUser) {
      const { data: adminRow } = await supabase.from("peh_admins").select("user_id").eq("user_id", currentUser.id).maybeSingle();
      currentAdmin = Boolean(adminRow);
      await loadClientPayments();
    }
    if (currentAdmin) {
      await loadAdminPayments();
      await loadAdminPaymentSettings();
    }
  }
  function init() {
    addClientPanel();
    const adminStatus = $("adminStatus");
    if (adminStatus && !$("pehAdminPayments")) {
      const panel = node("section", { class: "panel", id: "pehAdminPaymentsPanel" });
      panel.append(node("h3", {}, "Payment verification"));
      panel.append(node("p", { class: "muted" }, "Verify funds against the actual receiving account before approving work."));
      panel.append(node("div", { id: "pehAdminPayments" }, "Sign in as an authorized administrator to view payment submissions."));
      const settingsPanel = node("section", { class: "panel", id: "pehAdminPaymentSettingsPanel" });
      settingsPanel.append(node("h3", {}, "Payment method settings"));
      settingsPanel.append(node("p", { class: "muted" }, "Manage the approved receiving instructions and supported currencies. Keep account details accurate before enabling a method."));
      settingsPanel.append(node("div", { id: "pehAdminPaymentSettings" }, "Administrator access required."));
      panel.append(settingsPanel);
      const financeSection = $("pehAdminPaymentsSection");
      const financeContent = financeSection?.querySelector(".peh-workspace-section-content");
      if (financeContent) {
        financeContent.append(panel);
      } else {
        const adminRoot = $("admin")?.querySelector(".container");
        if (adminRoot) {
          const section = node("section", { class: "peh-workspace-section", id: "pehAdminPaymentsSection" });
          const heading = node("div", { class: "peh-workspace-section-heading" });
          heading.append(node("span", { class: "peh-section-eyebrow" }, "06 / FINANCE"));
          heading.append(node("h3", {}, "Payments & verification"));
          heading.append(node("p", {}, "Review client transfers, verify receipts and manage SEPA and Wise-to-Grey receiving instructions."));
          const content = node("div", { class: "peh-workspace-section-content" });
          content.append(panel);
          section.append(heading, content);
          adminRoot.append(section);
        } else {
          adminStatus.insertAdjacentElement("afterend", panel);
        }
      }
    }
    if (typeof supabase !== "undefined" && supabase) {
      supabase.auth.onAuthStateChange(() => { setTimeout(refresh, 0); });
      setTimeout(refresh, 0);
    } else {
      const timer = setInterval(() => {
        if (typeof supabase !== "undefined" && supabase) { clearInterval(timer); supabase.auth.onAuthStateChange(() => setTimeout(refresh, 0)); refresh(); }
      }, 250);
      setTimeout(() => clearInterval(timer), 15000);
    }
    $("refreshAdmin")?.addEventListener("click", () => setTimeout(loadAdminPayments, 300));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
