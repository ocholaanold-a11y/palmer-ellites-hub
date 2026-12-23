
const SERVICES=[
["✍️","Essay Writing","Essay planning, outlining, argument development, model examples and feedback to help students write their own original essays.",["Planning","Writing guidance"]],
["🎓","Research, Thesis & Dissertations","Research proposals, topic refinement, methodology coaching, literature search strategy, thesis/dissertation editing and chapter feedback.",["Research","Thesis support"]],
["💼","Business & Content Writing","Business reports, professional proposals, marketing copy, website content and articles for permitted professional use.",["Business","Content"]],
["📈","Excel Related Analysis","Excel formulas, pivot tables, data cleaning, dashboards, spreadsheet automation and analysis explanations.",["Spreadsheets","Analytics"]],
["🎨","PowerPoint & Canva Designs","Slide design, presentation redesign, infographics, posters, Canva templates and visual storytelling.",["Slides","Design"]],
["🌐","Website Analysis","Website usability reviews, accessibility audits, SEO basics, performance assessment and actionable recommendations.",["UX","Website audits"]],
["📊","Data Visualization","Graphs, charts, interactive dashboards, reports and clear explanation of data insights.",["Charts","Dashboards"]],
["📉","SPSS Analysis","Descriptive statistics, regression, hypothesis tests, ANOVA, SPSS output guidance and findings interpretation.",["Statistics","SPSS"]],
["📝","Proofreading & Editing","Grammar, clarity, style, structure and readability feedback while preserving the author's ideas and voice.",["Proofreading","Editing"]],
["📚","Tutoring & Study Support","Subject tutoring, concept explanations, study plans and constructive learning support.",["Learning","Coaching"]],
["📑","Report Checking","Checks for report organization, coherence, evidence use, formatting, citations and actionable revision suggestions.",["Review","Quality"]],
["🧾","Referencing & Formatting","APA, MLA, Harvard, Chicago and IEEE referencing guidance, citations and document formatting.",["Citations","Formatting"]],
["🔄","Revisions","Follow-up revisions to eligible design, editing and professional writing deliverables, plus improvement feedback and refinement.",["Updates","Feedback"]]
];
/* TEMPLATE DATA ONLY: never publish as genuine team member credentials. Edit with authorized facts. */
const WRITERS=[
{id:"statistics",initials:"DA",name:"Sample Specialist A",role:"Statistical Analysis Specialist",bio:"Illustrative profile for the SPSS, Excel and research methods team. Replace with a real professional's approved biography.",skills:["SPSS","Excel","Regression","Data interpretation"],qualifications:[],achievements:[],portfolio:[]},
{id:"editing",initials:"EB",name:"Sample Specialist B",role:"Editing & Report Review Specialist",bio:"Illustrative profile for proofreading, academic writing guidance, referencing and report checking.",skills:["Report review","APA style","Proofreading","Feedback"],qualifications:[],achievements:[],portfolio:[]},
{id:"design",initials:"PC",name:"Sample Specialist C",role:"Presentation & Design Specialist",bio:"Illustrative profile for PowerPoint, Canva, infographics and visual storytelling services.",skills:["PowerPoint","Canva","Slides","Infographics"],qualifications:[],achievements:[],portfolio:[]}
];
const $=id=>document.getElementById(id);
const escapeHtml = str=>String(str ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
$("year").textContent=new Date().getFullYear();
$("menuToggle").addEventListener("click",()=>{$("nav").classList.toggle("open")});
document.querySelectorAll(".nav-links a").forEach(x=>x.addEventListener("click",()=>$("nav").classList.remove("open")));
$("servicesGrid").innerHTML=SERVICES.map(s=>'<article class="service-card"><div class="service-icon">'+s[0]+'</div><h3>'+s[1]+'</h3><p>'+s[2]+'</p><a class="text-link service-select" href="#request" data-service="'+escapeHtml(s[1])+'">Request this service ↗</a></article>').join("");
$("serviceInput").innerHTML='<option value="">Select a service</option>'+SERVICES.map(s=>'<option value="'+escapeHtml(s[1])+'">'+s[1]+'</option>').join("");
const currencyCodes = Array.isArray(window.PEH_CONFIG?.currencyOptions) ? window.PEH_CONFIG.currencyOptions : ["USD","KES","EUR","GBP","CAD","AUD","INR","MYR","PHP","SGD","AED"];
const allowedCurrencies = [...new Set(currencyCodes.filter(c=>/^[A-Z]{3}$/.test(c)))];
$("currencyInput").innerHTML=allowedCurrencies.map(code=>'<option value="'+escapeHtml(code)+'">'+escapeHtml(code)+'</option>').join("");
$("currencyInput").value=allowedCurrencies.includes(window.PEH_CONFIG?.defaultCurrency)?window.PEH_CONFIG.defaultCurrency:(allowedCurrencies[0]||"USD");
$("currencyInput").addEventListener("change",()=>{ $("selectedCurrency").textContent=$("currencyInput").value; });
$("selectedCurrency").textContent=$("currencyInput").value;
document.querySelectorAll(".service-select").forEach(x=>x.addEventListener("click",()=>$("serviceInput").value=x.dataset.service));
$("writersGrid").innerHTML=WRITERS.map(w=>'<article class="writer-card"><div class="avatar" aria-hidden="true">'+escapeHtml(w.initials)+'</div><div class="role">'+escapeHtml(w.role)+'</div><h3>'+escapeHtml(w.name)+'</h3><p class="bio">'+escapeHtml(w.bio)+'</p><div class="tags">'+w.skills.map(t=>'<span class="tag">'+escapeHtml(t)+'</span>').join("")+'</div><div class="writer-footer"><span class="demo-tag">Sample — unverified</span><button type="button" class="button secondary view-profile" data-id="'+escapeHtml(w.id)+'">View Profile →</button></div></article>').join("");
$("writerInput").innerHTML='<option value="">No preference</option>'+WRITERS.map(w=>'<option value="'+escapeHtml(w.name)+'">'+escapeHtml(w.name)+' (sample)</option>').join("");
document.querySelectorAll(".view-profile").forEach(b=>b.addEventListener("click",()=>showProfile(b.dataset.id)));
const section=(heading,items,empty)=>'<section class="profile-section"><h4>'+heading+'</h4>'+(items.length?'<ul>'+items.map(item=>'<li>'+escapeHtml(item)+'</li>').join("")+'</ul>':'<p class="muted">'+empty+'</p>')+'</section>';
function showProfile(id){
 const w=WRITERS.find(x=>x.id===id);if(!w)return;
 $("profileContent").innerHTML='<span class="eyebrow">SPECIALIST PROFILE · SAMPLE TEMPLATE</span><div class="avatar">'+escapeHtml(w.initials)+'</div><h2>'+escapeHtml(w.name)+'</h2><strong>'+escapeHtml(w.role)+'</strong><p>'+escapeHtml(w.bio)+'</p>'+section("Areas of expertise",w.skills,"Not specified")+section("Qualifications",w.qualifications,"Awaiting verification of credentials")+section("Achievements",w.achievements,"No verified achievements published yet")+section("Portfolio and previous work",w.portfolio,"Sample work will appear here once authorized")+'<p class="form-status">This demonstration profile does not represent a verified PEH team member.</p><a href="#request" class="button primary" id="chooseWriter">Request this specialist →</a>';
 $("profileModal").showModal();
 $("chooseWriter").addEventListener("click",()=>{$("writerInput").value=w.name;$("profileModal").close();});
}
$("closeModal").addEventListener("click",()=>$("profileModal").close());
$("profileModal").addEventListener("click",e=>{if(e.target===$("profileModal"))$("profileModal").close()});
const settings=window.PEH_CONFIG||{};
const isConfigured=typeof settings.supabaseUrl==="string"&&/^https:\/\/.+supabase.co\/?$/.test(settings.supabaseUrl)&&settings.supabaseAnonKey&&settings.supabaseAnonKey!=="REPLACE_ME";
let supabase=null;
let pehPasswordRecoveryMode=false;
async function initSupabase(){
 if(!isConfigured)return;
 try{
  const mod=await import("https://esm.sh/@supabase/supabase-js@2.57.0");
  supabase=mod.createClient(settings.supabaseUrl,settings.supabaseAnonKey);
  // Register before loading the session so PASSWORD_RECOVERY links are caught.
  supabase.auth.onAuthStateChange((event,s)=>{
    if(event==="PASSWORD_RECOVERY"){
      pehPasswordRecoveryMode=true;
      $("pehResetRequestForm").classList.add("hidden");
      $("pehNewPasswordTitle").textContent="Set your new password";
      $("pehNewPasswordHint").textContent="Your reset link was verified. Set a unique password with at least 12 characters.";
      $("pehNewPasswordForm").classList.remove("hidden");
      $("pehNewPasswordForm").scrollIntoView({behavior:"smooth",block:"center"});
      window.location.hash="dashboard";
      showNotice("authStatus","Password reset link verified. Choose a new password below.","success");
    }
    if(event==="SIGNED_OUT"){
      pehPasswordRecoveryMode=false;
      $("pehNewPasswordForm").reset();
      $("pehNewPasswordForm").classList.add("hidden");
    }
    showAuth(s?.user);
    if(s?.user)loadOrders();
  });
  const {data:{session}}=await supabase.auth.getSession();
  showAuth(session?.user);
  loadPublicWriters();
 }catch(err){showNotice("authStatus","Secure account service is currently unavailable.","error")}
}
function showNotice(id,msg,type){const el=$(id);el.textContent=msg;el.className="form-status "+(type==="error"?"feedback-error":type==="success"?"feedback-success":"")}
let currentAdmin = false;
async function checkAdmin(user){
 if(!supabase || !user){ currentAdmin=false; $("admin").classList.add("hidden"); return; }
 const {data,error} = await supabase.from("peh_admins").select("user_id").eq("user_id",user.id).maybeSingle();
 currentAdmin = !error && Boolean(data);
 $("admin").classList.toggle("hidden",!currentAdmin);
 if(currentAdmin) { await loadAdmin(); await loadWriterAdmin(); }
}
let activeAccountId=null;
let accountRenderVersion=0;
// Role buttons select a login destination, NOT a permission.
// Supabase peh_admins / peh_writer_accounts and RLS grant actual access.
let pehSelectedLoginRole="client";
const pehRoleNames={client:"Client",writer:"Writer",admin:"Administrator"};
const pehRoleDescriptions={
  client:"For clients submitting requests, tracking projects and downloading completed documents.",
  writer:"For verified PEH writers whose accounts have been approved and linked by an administrator.",
  admin:"For authorized PEH administrators managing orders, writers, messaging and safety reports."
};
function selectPehLoginRole(role){
 if(!["client","writer","admin"].includes(role))return;
 pehSelectedLoginRole=role;
 for(const btn of document.querySelectorAll("[data-peh-role]")){
   const active=btn.dataset.pehRole===role;
   btn.classList.toggle("is-selected",active);
   btn.setAttribute("aria-pressed",String(active));
 }
 $("pehLoginHeading").textContent=pehRoleNames[role]+" Login";
 $("pehRoleDescription").textContent=pehRoleDescriptions[role];
 $("signIn").textContent="Sign in as "+pehRoleNames[role];
 $("signUp").classList.toggle("hidden",role!=="client"||Boolean(activeAccountId));
 if(role!=="client"){
   $("pehResetRequestForm").classList.add("hidden");
 }
 if(role==="writer")showNotice("authStatus","Writer access requires approval and linking to a PEH specialist profile.","");
 else if(role==="admin")showNotice("authStatus","Administrator access is granted only to authorized PEH accounts.","");
 else showNotice("authStatus","","");
}
document.querySelectorAll("[data-peh-role]").forEach(btn=>
 btn.addEventListener("click",()=>selectPehLoginRole(btn.dataset.pehRole))
);
async function pehVerifySelectedRole(user){
 if(pehSelectedLoginRole==="client")return true;
 const table=pehSelectedLoginRole==="admin"?"peh_admins":"peh_writer_accounts";
 const columns=pehSelectedLoginRole==="admin"?"user_id":"user_id,suspended";
 const {data,error}=await supabase.from(table).select(columns).eq("user_id",user.id).maybeSingle();
 if(error)throw error;
 if(!data)return false;
 if(pehSelectedLoginRole==="writer"&&data.suspended)return false;
 return true;
}

function showAuth(user){
 if(!supabase)return;
 const nextAccountId=user?.id||null;
 if(activeAccountId!==nextAccountId){
   activeAccountId=nextAccountId;
   accountRenderVersion++;
   // Clear all previously rendered account-specific information before loading
   // the new user's data. Important for shared computers/browser sessions.
   $("ordersPanel").textContent="Loading projects for the current account…";
   $("adminOrders").replaceChildren();
   $("admin").classList.add("hidden");
   currentAdmin=false;
   const privateIds=["pehRevisionCustomerList","pehAdminDeliveryList","pehAdminRevisions","pehNotificationItems","pehWriterProjects","pehDraftOrders","pehWriterLinks"];
   for(const id of privateIds){const el=$(id);if(el)el.replaceChildren();}
   for(const el of document.querySelectorAll(".peh-file-results"))el.replaceChildren();
   $("pehWriterWorkspace")?.classList.add("hidden");
   $("pehNotificationsPanel")?.querySelector("#pehUnreadCount")?.replaceChildren();
 }
 $("authState").textContent=user?"Signed in as "+user.email:"Sign in to view your requests and order progress.";
 $("signOut").classList.toggle("hidden",!user);
 $("signIn").classList.toggle("hidden",!!user);$("signUp").classList.toggle("hidden",!!user||pehSelectedLoginRole!=="client");
 $("authPassword").required=!user;$("authEmail").required=!user;
 $("authForm").classList.toggle("hidden",!!user);
 $("pehForgotPassword").classList.toggle("hidden",!!user);
 $("pehChangePassword").classList.toggle("hidden",!user||pehPasswordRecoveryMode);
 if(user)$("pehResetRequestForm").classList.add("hidden");
 if(user)loadOrders();else $("ordersPanel").innerHTML='<p>Sign in to see your projects.</p>';
 checkAdmin(user);
}
async function authAction(type){
 if(!supabase)return showNotice("authStatus","Accounts are not yet enabled. PEH must connect a secure database before registration opens.","error");
 const email=$("authEmail").value.trim(),password=$("authPassword").value;
 if(!email||password.length<8)return showNotice("authStatus","Enter an email address and password (at least 8 characters).","error");
 let result;
 if(type==="signup"){
  if(pehSelectedLoginRole!=="client")return showNotice("authStatus","Writer and administrator access is approval-only. Create a client account first, then request PEH authorization.","error");
  if(!confirm("Please confirm you are at least 18 years old. Under-18 registration is not available in this launch version."))return;
  result=await supabase.auth.signUp({email,password});
 }else result=await supabase.auth.signInWithPassword({email,password});
 if(result.error)return showNotice("authStatus",result.error.message,"error");
 if(type==="signin"){
   try{
     const account=result.data?.user;
     if(!account)throw new Error("Please verify your account and try signing in again.");
     const permitted=await pehVerifySelectedRole(account);
     if(!permitted){
       await supabase.auth.signOut();
       return showNotice("authStatus","This account does not have "+pehRoleNames[pehSelectedLoginRole].toLowerCase()+" access. Select the correct login type or contact PEH Administration for authorization.","error");
     }
     showNotice("authStatus","Signed in successfully as "+pehRoleNames[pehSelectedLoginRole]+".","success");
     if(pehSelectedLoginRole==="admin")window.location.hash="admin";
     else if(pehSelectedLoginRole==="writer")setTimeout(()=>document.getElementById("pehWriterWorkspace")?.scrollIntoView({behavior:"smooth",block:"start"}),400);
     else window.location.hash="dashboard";
   }catch(err){
     await supabase.auth.signOut();
     showNotice("authStatus","Unable to verify this login type: "+(err?.message||String(err)),"error");
   }
 }else{
   showNotice("authStatus","Account request received. Check email for verification, if required.","success");
 }
}
$("signIn").addEventListener("click",()=>authAction("signin"));
$("signUp").addEventListener("click",()=>authAction("signup"));
$("signOut").addEventListener("click",async()=>{if(supabase)await supabase.auth.signOut();});

function pehPasswordMessage(id,msg,error=false){
 const el=$(id);
 el.textContent=msg;
 el.className="form-status "+(error?"feedback-error":"feedback-success");
}
$("pehForgotPassword").addEventListener("click",()=>{
 $("pehNewPasswordForm").classList.add("hidden");
 $("pehResetEmail").value=$("authEmail").value.trim();
 $("pehResetRequestForm").classList.remove("hidden");
 $("pehResetRequestStatus").textContent="";
 $("pehResetEmail").focus();
});
$("pehResetCancel").addEventListener("click",()=>{
 $("pehResetRequestForm").reset();
 $("pehResetRequestForm").classList.add("hidden");
});
$("pehChangePassword").addEventListener("click",()=>{
 pehPasswordRecoveryMode=false;
 $("pehResetRequestForm").classList.add("hidden");
 $("pehNewPasswordForm").reset();
 $("pehNewPasswordTitle").textContent="Change your password";
 $("pehNewPasswordHint").textContent="Enter a new password with at least 12 characters.";
 $("pehNewPasswordStatus").textContent="";
 $("pehNewPasswordForm").classList.remove("hidden");
 $("pehNewPassword").focus();
});
$("pehPasswordCancel").addEventListener("click",()=>{
 if(pehPasswordRecoveryMode){
   pehPasswordMessage("pehNewPasswordStatus","Set your password to complete recovery, or sign out to cancel.",true);
   return;
 }
 $("pehNewPasswordForm").reset();
 $("pehNewPasswordForm").classList.add("hidden");
});
$("pehResetRequestForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const email=$("pehResetEmail").value.trim();
 if(!email||!$("pehResetEmail").checkValidity())return pehPasswordMessage("pehResetRequestStatus","Enter a valid email address.",true);
 if(!supabase)return pehPasswordMessage("pehResetRequestStatus","Account service unavailable. Try again shortly.",true);
 const button=e.currentTarget.querySelector('button[type="submit"]');
 button.disabled=true;button.textContent="Sending…";
 try{
   // Redirect to the website root so Supabase can safely process the recovery callback.\n   // This URL must be allow-listed in Supabase Auth URL Configuration.
   const redirectTo=window.location.origin+window.location.pathname;
   const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo});
   if(error)pehPasswordMessage("pehResetRequestStatus","Unable to send a reset email: "+error.message,true);
   else pehPasswordMessage("pehResetRequestStatus","If an eligible PEH account exists for this email, password-reset instructions will arrive shortly. Check your inbox and spam folder.");
 }catch(err){pehPasswordMessage("pehResetRequestStatus","Unable to request a reset link. Check your connection.",true);}
 finally{button.disabled=false;button.textContent="Send reset link";}
});
$("pehNewPasswordForm").addEventListener("submit",async e=>{
 e.preventDefault();
 // currentTarget is cleared after the first await; retain the form reference.
 const passwordForm=e.currentTarget;
 const next=$("pehNewPassword").value,confirmPassword=$("pehConfirmPassword").value;
 if(next.length<12)return pehPasswordMessage("pehNewPasswordStatus","Use a password with at least 12 characters.",true);
 if(next!==confirmPassword)return pehPasswordMessage("pehNewPasswordStatus","Passwords do not match.",true);
 if(!supabase)return pehPasswordMessage("pehNewPasswordStatus","Account service unavailable.",true);
 const button=$("pehSavePassword");
 button.disabled=true;button.textContent="Saving…";
 try{
   const {data:{user},error:userError}=await supabase.auth.getUser();
   if(userError||!user)throw new Error("Your session has expired. Request a fresh reset link.");
   const {error}=await supabase.auth.updateUser({password:next});
   if(error)throw error;
   pehPasswordRecoveryMode=false;
   passwordForm.reset();
   passwordForm.classList.add("hidden");
   $("pehChangePassword").classList.remove("hidden");
   pehPasswordMessage("authStatus","Your password has been updated successfully. Your account permissions and assigned projects are unchanged.");
 }catch(err){
   pehPasswordMessage("pehNewPasswordStatus",err?.message||"Could not update the password. Try again.",true);
 }finally{button.disabled=false;button.textContent="Save new password";}
});
async function loadOrders(){
 if(!supabase)return;
 const version=accountRenderVersion;
 const {data:{user}}=await supabase.auth.getUser();
 if(!user||activeAccountId!==user.id||version!==accountRenderVersion)return;
 const {data,error}=await supabase.from("orders").select("id,service,description,deadline,status,created_at,requested_currency,quote_amount").eq("user_id",user.id).order("created_at",{ascending:false}).limit(30);
 if(activeAccountId!==user.id||version!==accountRenderVersion)return;
 if(error){$("ordersPanel").innerHTML='<p>Orders will appear when the secure PEH database and access policies are configured.</p>';return;}
 $("ordersPanel").innerHTML=data?.length?data.map(o=>'<div class="screen-line"><div><b>'+escapeHtml(o.service)+'</b><small>'+escapeHtml(new Date(o.created_at).toLocaleDateString())+' · '+escapeHtml(o.status)+(o.quote_amount!=null?' · Quote: '+escapeHtml(o.requested_currency)+' '+escapeHtml(Number(o.quote_amount).toFixed(2)):'')+'</small></div></div>').join(""):'<div class="empty-state"><div class="empty-icon">📦</div><b>No projects yet</b><p>Your project updates will appear here.</p></div>';
}
const formFeedback = $("submissionFeedback");
function displaySubmissionFeedback(ok, title, message, reference) {
  formFeedback.classList.remove("hidden","is-success","is-error");
  formFeedback.classList.add(ok?"is-success":"is-error");
  $("submissionTitle").textContent=title;
  $("submissionMessage").textContent=message;
  $("submissionFeedback").querySelector(".submission-feedback-icon").textContent=ok?"✓":"!";
  const ref=$("submissionReference");
  ref.classList.toggle("hidden",!reference);
  ref.textContent=reference?"Request reference: "+reference:"";
  formFeedback.scrollIntoView({behavior:"smooth",block:"center"});
  formFeedback.focus({preventScroll:true});
}
function submissionError(message){
  displaySubmissionFeedback(false,"Your request was not submitted",message,"");
  showNotice("requestStatus","Submission unsuccessful. Please review the message below.","error");
}
$("newRequest").addEventListener("click",()=>{
  formFeedback.classList.add("hidden");
  $("requestForm").reset();
  $("selectedCurrency").textContent=$("currencyInput").value;
  $("serviceInput").focus();
});
let submittingRequest=false;
$("requestForm").addEventListener("submit",async e=>{
  e.preventDefault();
  if(submittingRequest)return;
  formFeedback.classList.add("hidden");
  const attachment=$("attachment").files[0];
  if(attachment&&attachment.size>50*1024*1024)return submissionError("The selected file is larger than 50 MB. Choose a smaller file.");
  if(!supabase)return submissionError("The secure order service is not available. Please contact PEH support. No request has been saved.");
  if(attachment)return submissionError("File uploads are not enabled yet. Remove the attachment and submit the text instructions only. No request was saved.");
  const date=new Date($("deadline").value);
  if(!Number.isFinite(date.getTime())||date.getTime()<=Date.now())return submissionError("Choose a valid future deadline.");
  submittingRequest=true;
  const submitButton=$("requestForm").querySelector('button[type="submit"]');
  submitButton.disabled=true;
  submitButton.textContent="Submitting request…";
  showNotice("requestStatus","Securely submitting your request…","");
  try{
    const {data:{user},error:authError}=await supabase.auth.getUser();
    if(authError||!user)return submissionError("Please sign in to your student account before submitting. Your request has not been saved.");
    const payload={user_id:user.id,service:$("serviceInput").value,description:$("description").value,deadline:date.toISOString(),contact_email:$("requestEmail").value,preferred_writer:$("writerInput").value||null,requested_currency:$("currencyInput").value,status:"submitted"};
    const {data,error}=await supabase.from("orders").insert(payload).select("id").single();
    if(error)return submissionError("Supabase could not save your request: "+error.message);
    if(!data?.id)return submissionError("Your submission could not be confirmed. Please check My Orders before trying again.");
    displaySubmissionFeedback(true,"Congratulations! Your task has been received.","Thank you for choosing Palmer Ellites Hub (PEH). Your request has been submitted successfully. Our team will review your requirements and prepare a quotation. You can track the request in My Account.",data.id);
    showNotice("requestStatus","Request received successfully.","success");
    $("requestForm").reset();
    $("selectedCurrency").textContent=$("currencyInput").value;
    loadOrders();
    if(currentAdmin)loadAdmin();
  }catch(err){
    submissionError("We could not confirm your request because of a connection error. Please check My Orders before trying again.");
  }finally{
    submittingRequest=false;
    submitButton.disabled=false;
    submitButton.textContent="Submit quote request →";
  }
});

const ADMIN_STATUSES=["submitted","quoted","awaiting_payment","paid","assigned","in_progress","review","delivered","cancelled"];
let adminRecords=[];
function adminOrderMarkup(o){
  const statusOpts=ADMIN_STATUSES.map(st=>'<option value="'+st+'"'+(o.status===st?' selected':'')+'>'+st.replaceAll("_"," ")+'</option>').join("");
  const assignOptions='<option value="">Unassigned</option>'+adminWriters.map(w=>'<option value="'+escapeHtml(w.id)+'"'+(o.assigned_writer_id===w.id?' selected':'')+'>'+escapeHtml(w.display_name)+'</option>').join("");
  return '<article class="admin-order"><div class="admin-order-heading"><div><strong>'+escapeHtml(o.service)+'</strong><span class="tag">'+escapeHtml(o.status.replaceAll("_"," "))+'</span></div><small>'+escapeHtml(new Date(o.created_at).toLocaleString())+'</small></div><p>'+escapeHtml(o.description)+'</p><p class="muted">Customer: '+escapeHtml(o.contact_email)+' · Deadline: '+escapeHtml(new Date(o.deadline).toLocaleString())+' · Currency: '+escapeHtml(o.requested_currency||"USD")+'</p><div class="admin-controls"><label>Quoted amount<input type="number" min="0" step="0.01" class="admin-quote" data-order="'+escapeHtml(o.id)+'" value="'+(o.quote_amount==null?"":escapeHtml(o.quote_amount))+'" placeholder="Enter amount"></label><label>Order status<select class="admin-status-select" data-order="'+escapeHtml(o.id)+'">'+statusOpts+'</select></label><label>Assigned specialist<select class="admin-assignee" data-order="'+escapeHtml(o.id)+'">'+assignOptions+'</select></label><button type="button" class="button primary admin-save" data-order="'+escapeHtml(o.id)+'">Save changes</button></div></article>';
}
async function loadAdmin(){
 if(!supabase || !currentAdmin)return;
 const {data,error}=await supabase.from("orders").select("id,user_id,service,description,deadline,contact_email,preferred_writer,requested_currency,status,quote_amount,created_at").order("created_at",{ascending:false}).limit(100);
 if(error){showNotice("adminStatus","Unable to load admin orders: "+error.message,"error");return;}
 adminRecords=data||[];
 if(adminRecords.length){
   const assignmentResults=await supabase.from("orders").select("id,assigned_writer_id").in("id",adminRecords.map(o=>o.id));
   if(!assignmentResults.error){
     const assignmentById=new Map((assignmentResults.data||[]).map(x=>[x.id,x.assigned_writer_id]));
     adminRecords.forEach(o=>o.assigned_writer_id=assignmentById.get(o.id)||null);
   }
 }
 $("adminTotal").textContent=adminRecords.length;
 $("adminNew").textContent=adminRecords.filter(o=>o.status==="submitted").length;
 $("adminQuoted").textContent=adminRecords.filter(o=>o.status==="quoted").length;
 $("adminProgress").textContent=adminRecords.filter(o=>o.status==="in_progress").length;
 renderAdminOrders();
 showNotice("adminStatus",adminRecords.length+" order(s) loaded (maximum 100 most recent).","success");
}
function renderAdminOrders(){
 const filter=$("adminFilter").value;
 const rows=adminRecords.filter(o=>filter==="all"||o.status===filter);
 $("adminOrders").innerHTML=rows.length?rows.map(adminOrderMarkup).join(""):'<p class="muted">No requests match this filter.</p>';
 $("adminOrders").querySelectorAll(".admin-save").forEach(btn=>btn.addEventListener("click",()=>saveAdminOrder(btn.dataset.order)));
}
async function saveAdminOrder(id){
 if(!currentAdmin || !supabase)return;
 const o=adminRecords.find(x=>x.id===id);if(!o)return;
 const quoteEl=Array.from(document.querySelectorAll(".admin-quote")).find(x=>x.dataset.order===id);
 const statusEl=Array.from(document.querySelectorAll(".admin-status-select")).find(x=>x.dataset.order===id);
 if(!quoteEl || !statusEl)return;
 const amount=quoteEl.value.trim()===""?null:Number(quoteEl.value);
 if(amount!==null && (!Number.isFinite(amount)||amount<0||amount>9999999999.99))return showNotice("adminStatus","Please enter a valid non-negative quote amount.","error");
 const status=statusEl.value;
 if(!ADMIN_STATUSES.includes(status))return;
 if(status==="quoted" && amount===null)return showNotice("adminStatus","Add a quote amount before marking a request quoted.","error");
 if(o.status==="paid" && status!==o.status)return showNotice("adminStatus","Paid orders require a secure server-side transition workflow. This dashboard cannot alter their status.","error");
 const assignee=Array.from(document.querySelectorAll(".admin-assignee")).find(x=>x.dataset.order===id);
 const selectedWriter=assignee?.value||null;
 if(selectedWriter && !adminWriters.some(w=>w.id===selectedWriter))return showNotice("adminStatus","Select a valid PEH specialist.","error");
 const {error}=await supabase.from("orders").update({quote_amount:amount,status}).eq("id",id);
 if(!error && assignee && (selectedWriter!== (o.assigned_writer_id||null))){
   const {error:assignError}=await supabase.from("orders").update({assigned_writer_id:selectedWriter}).eq("id",id);
   if(assignError)return showNotice("adminStatus","Quote saved, but writer assignment failed. Check that supabase-writers-migration.sql has been applied: "+assignError.message,"error");
 }
 if(error)return showNotice("adminStatus","Update failed: "+error.message,"error");
 showNotice("adminStatus","Quote and status saved.","success");
 await loadAdmin();
}
$("adminFilter").addEventListener("change",renderAdminOrders);
$("refreshAdmin").addEventListener("click",loadAdmin);


/* Real specialist profiles: all changes are protected by PEH Supabase RLS.
 * Client-side admin checks control visibility, not database authorization. */
let approvedWriters=[];
let adminWriters=[];
function writerInitials(name){return name.trim().split(/\\s+/).slice(0,2).map(p=>p[0]?.toUpperCase()||"").join("");}
function linesToArray(id){return $(id).value.split(/\\r?\\n/).map(x=>x.trim()).filter(Boolean);}
function approvedProfileCard(w){
 const labels=(w.skills||[]).slice(0,5).map(x=>'<span class="tag">'+escapeHtml(x)+'</span>').join("");
 return '<article class="writer-card"><div class="avatar" aria-hidden="true">'+escapeHtml(writerInitials(w.display_name))+'</div><div class="role">'+escapeHtml(w.specialty)+'</div><h3>'+escapeHtml(w.display_name)+'</h3><p class="bio">'+escapeHtml(w.biography||"Professional PEH specialist")+'</p><div class="tags">'+labels+'</div><div class="writer-footer"><span class="demo-tag">PEH specialist</span><button type="button" class="button secondary real-profile" data-id="'+escapeHtml(w.id)+'">View profile →</button></div></article>';
}
function showRealProfile(id){
 const w=approvedWriters.find(v=>v.id===id);if(!w)return;
 const links=(w.portfolio_links||[]).filter(url=>/^https:\/\//i.test(url)).map(url=>'<li><a class="text-link" target="_blank" rel="noopener noreferrer" href="'+escapeHtml(url)+'">'+escapeHtml(url)+'</a></li>').join("");
 $("profileContent").innerHTML='<span class="eyebrow">PEH PROFESSIONAL PROFILE</span><div class="avatar">'+escapeHtml(writerInitials(w.display_name))+'</div><h2>'+escapeHtml(w.display_name)+'</h2><strong>'+escapeHtml(w.specialty)+'</strong><p>'+escapeHtml(w.biography||"")+'</p>'+section("Areas of expertise",w.skills||[],"Details coming soon")+section("Qualifications",w.qualifications||[],"No published qualifications")+section("Achievements",w.achievements||[],"No published achievements")+'<section class="profile-section"><h4>Portfolio</h4>'+(links?'<ul>'+links+'</ul>':'<p class="muted">No portfolio links published yet</p>')+'</section><a href="#request" class="button primary" id="selectRealWriter">Request this specialist →</a>';
 $("profileModal").showModal();
 $("selectRealWriter").addEventListener("click",()=>{$("profileModal").close(); $("writerInput").value=w.id;});
}
async function loadPublicWriters(){
 if(!supabase)return;
 const {data,error}=await supabase.from("peh_writers").select("id,display_name,specialty,biography,skills,qualifications,achievements,portfolio_links").eq("published",true).order("created_at",{ascending:false});
 if(error)return; // Until the migration is applied, the sample preview remains clearly marked.
 approvedWriters=data||[];
 if(approvedWriters.length){
  $("writersGrid").innerHTML=approvedWriters.map(approvedProfileCard).join("");
  $("writerInput").innerHTML='<option value="">No preference</option>'+approvedWriters.map(w=>'<option value="'+escapeHtml(w.id)+'">'+escapeHtml(w.display_name)+'</option>').join("");
  document.querySelectorAll(".real-profile").forEach(btn=>btn.addEventListener("click",()=>showRealProfile(btn.dataset.id)));
  const note=document.querySelector("#writers .notice");
  if(note)note.textContent="Profiles shown here have been approved for publication by PEH. Verify specific qualifications with the team when selecting a specialist.";
 }else{
  $("writerInput").innerHTML='<option value="">No preference</option>';
  $("writersGrid").innerHTML='<div class="panel writer-empty"><h3>Our specialist profiles are being prepared</h3><p>Verified professional profiles will appear here as our team publishes them. You can request a service without choosing a specialist.</p></div>';
  const note=document.querySelector("#writers .notice");
  if(note)note.textContent="Only permissioned, PEH-approved professional profiles will be published.";
 }
}
function resetWriterEditor(){
 $("writerEditorForm").reset();$("editingWriterId").value="";
}
function renderWriterAdmin(){
 $("writerAdminList").innerHTML=adminWriters.length?adminWriters.map(w=>'<div class="admin-order"><div class="admin-order-heading"><strong>'+escapeHtml(w.display_name)+'</strong><span class="tag">'+(w.published?'Published':'Draft')+'</span></div><p>'+escapeHtml(w.specialty)+'</p><button type="button" class="button secondary edit-writer" data-id="'+escapeHtml(w.id)+'">Edit specialist</button></div>').join(""):'<p class="muted">No specialist profiles created yet.</p>';
 document.querySelectorAll(".edit-writer").forEach(btn=>btn.addEventListener("click",()=>editWriter(btn.dataset.id)));
}
function editWriter(id){
 const w=adminWriters.find(x=>x.id===id);if(!w)return;
 const fields=[["writerName","display_name"],["writerSpecialty","specialty"],["writerBio","biography"],["writerSkills","skills"],["writerQualifications","qualifications"],["writerAchievements","achievements"],["writerPortfolio","portfolio_links"]];
 for(const [el,key] of fields)$(el).value=Array.isArray(w[key])?w[key].join("\n"):(w[key]||"");
 $("editingWriterId").value=w.id;$("writerPublish").checked=!!w.published;
 $("writerEditorForm").scrollIntoView({behavior:"smooth",block:"center"});
}
async function loadWriterAdmin(){
 if(!supabase||!currentAdmin)return;
 const {data,error}=await supabase.from("peh_writers").select("id,display_name,specialty,biography,skills,qualifications,achievements,portfolio_links,published,created_at").order("created_at",{ascending:false});
 if(error){showNotice("writerAdminStatus","To enable writer profiles, apply supabase-writers-migration.sql from GitHub in your Supabase SQL Editor. "+error.message,"error");return;}
 adminWriters=data||[];renderWriterAdmin();
 showNotice("writerAdminStatus",adminWriters.length+" specialist profile(s) loaded.","success");
}
$("writerReset").addEventListener("click",resetWriterEditor);
$("writerEditorForm").addEventListener("submit",async event=>{
 event.preventDefault();
 if(!supabase||!currentAdmin)return showNotice("writerAdminStatus","Only an authorized PEH administrator can manage profiles.","error");
 const links=linesToArray("writerPortfolio");
 if(links.some(url=>!/^https:\/\//i.test(url)))return showNotice("writerAdminStatus","Portfolio links must start with https://","error");
 const obj={display_name:$("writerName").value.trim(),specialty:$("writerSpecialty").value.trim(),biography:$("writerBio").value.trim(),skills:linesToArray("writerSkills"),qualifications:linesToArray("writerQualifications"),achievements:linesToArray("writerAchievements"),portfolio_links:links,published:$("writerPublish").checked};
 const id=$("editingWriterId").value;
 const {error}=id?await supabase.from("peh_writers").update(obj).eq("id",id):await supabase.from("peh_writers").insert(obj);
 if(error)return showNotice("writerAdminStatus","Profile could not be saved: "+error.message,"error");
 resetWriterEditor();
 showNotice("writerAdminStatus","Specialist profile saved successfully.","success");
 await loadWriterAdmin();await loadPublicWriters();
});

initSupabase();

