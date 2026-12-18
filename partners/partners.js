'use strict';
const service = 'https://script.google.com/macros/s/AKfycbwmhUXDVgvw1IEhC9Iq9JAFN6EMuCsW6ipL1z_r2nwkQg7LNX3g251FK4_CxLm3J85yDQ/exec';
const $ = id => document.getElementById(id);
const support = 'support@creet.in';
const money = paise => '₹'+(paise/100).toLocaleString('en-IN',{maximumFractionDigits:2});
const date = iso => iso ? new Date(iso+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}) : '—';
const safe = s => String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const modal=$('modal');
const email = (subject,body,cc) => 'mailto:'+support+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)+(cc?'&cc='+encodeURIComponent(cc):'');
const linkKeys=['join','desk','sample'];
let key='',session=null,sample=false,timeout,request;
function calculate(){
  const n=Number($('fees').value);
  $('amount').textContent=money(n*100);
  $('share').textContent=money(n*20);
  $('fees').setAttribute('aria-valuetext',money(n*100)+' in eligible fees');
}
$('fees').addEventListener('input',calculate);calculate();
function menu(show){ $('menu').setAttribute('aria-expanded',String(show));$('nav').classList.toggle('open',show); }
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
$('nav').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function clearHash(){if(linkKeys.includes(location.hash.slice(1)))history.replaceState(null,'',location.pathname);}
function closeModal(){
  if($('login')){request?.abort();request=null}
  if(modal.open)modal.close();
  $('modalBody').replaceChildren();clearHash();
}
modal.querySelector('.close').onclick=closeModal;
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
function pop(title,body){
  $('modalBody').innerHTML='<p class="eyebrow"><svg><use href="#marks"/></svg>Creet partners</p><h2 id="dialog-title">'+title+'</h2>'+body;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  modal.querySelector('input')?.focus();
}
function draft(subject,body,cc=''){
  pop('Your email is ready','<p>Open your email app, check the draft and send it from '+(cc?'your confirmed address.':'the address you want to use.')+' Nothing has been sent yet.</p>'+
    '<p class="fine">To &nbsp; '+support+(cc?'<br>Copy &nbsp; '+safe(cc):'')+'<br>Subject &nbsp; '+safe(subject)+'</p>'+
    '<textarea id="draft" readonly rows="6" aria-label="Email draft"></textarea><a id="email" class="btn">Open email app ↗</a>'+
    '<button id="copy" class="btn outline">Copy email text</button><p class="fine" role="status" id="copyStatus"></p>');
  $('draft').value=body;$('email').href=email(subject,body,cc);
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(body);$('copyStatus').textContent='Copied. Paste it into a new email.'}
    catch{$('draft').select();$('copyStatus').textContent='Use the copy command on the selected text.'}
  };
}
function join(){
  pop('Join by email','<p>Read the <a href="terms-v1.pdf" target="_blank" rel="noopener">one-page terms ↗</a> first. Ask us anything at <a href="mailto:support@creet.in">support@creet.in</a>. No payment details or signed PDF needed.</p>'+
    '<form id="joinForm"><label>Full name<input name="fullname" autocomplete="name" required minlength="2" maxlength="72"></label>'+
    '<label class="check"><input type="checkbox" required>I’ve read and agree to Creet referral terms v1, dated 16 Dec 2026. This is commission only.</label>'+
    '<button class="btn">Prepare my email</button></form><p class="fine">You send the email yourself. Please wait for written confirmation before making introductions.</p>');
  $('joinForm').onsubmit=e=>{
    e.preventDefault();
    const f=e.target.elements.fullname,name=f.value.trim();
    if(name.length<2){f.focus();return}
    draft('Creet referral terms v1 - 16 Dec 2026','Hi Creet,\n\nI agree to Creet referral terms v1, 16 Dec 2026.\n\n'+name);
  };
}
function introduction(){
  if(!session || sample || !session.active)return;
  pop('Introduce a business','<p>We’ll prepare an email with the business copied in. Keep contact details out of the description. No private files, please.</p>'+
    '<form id="introForm"><label>Business name<input name="business" required maxlength="65"></label><label>Business email to copy<input name="client" required type="email" maxlength="150"></label>'+
    '<label>What would they like help with?<textarea name="need" maxlength="400" required rows="3" placeholder="For example, keeping track of part payments."></textarea></label>'+
    '<label class="check"><input type="checkbox" required>They agreed to this introduction.</label><button class="btn">Prepare introduction</button></form><p class="fine">We log your introduction after the email arrives. The original email time determines credit.</p>');
  $('introForm').onsubmit=e=>{
    e.preventDefault();
    const f=new FormData(e.target),business=f.get('business').trim(),client=f.get('client').trim(),need=f.get('need').trim();
    if(!business||!need||/[?#&,;]/.test(client)){e.target.elements.client.focus();return}
    draft('Introduction to '+business,'Hi Creet,\n\nI’d like to introduce '+business+'. They’ve agreed to this introduction and are copied here.\n\n'+need+'\n\nI’ll leave you to take it from here.',client);
  };
}
function login(note=''){
  pop('Partner sign in','<p>Use the private code from your confirmation email. Keep it to yourself, just like a password.</p>'+
    '<form id="login"><label>Private access code<input id="code" type="password" autocomplete="off" spellcheck="false" maxlength="80" required></label>'+
    '<p id="error" role="alert" class="error"></p><button class="btn" id="submit">View my referrals</button></form>'+
    '<p class="fine">Lost your code? Email <a href="mailto:support@creet.in?subject=Replace%20my%20partner%20code">support@creet.in</a> from your confirmed address.</p>');
  $('error').textContent=note;
  $('login').onsubmit=e=>{
    e.preventDefault();
    const code=$('code').value.replace(/[\s-]/g,'').toUpperCase();
    if(!/^CP[A-F0-9]{40}$/.test(code)){$('error').textContent='Copy the full code from your email, starting with CP.';return}
    $('submit').disabled=true;$('submit').textContent='Checking…';$('error').textContent='';
    fetchDesk(code);
  };
}
async function fetchDesk(code){
  request?.abort();
  const controller=new AbortController();request=controller;
  const timer=setTimeout(()=>controller.abort(),23000);
  const updating=!!session;
  if(updating){$('refresh').disabled=true;$('update').textContent='Refreshing…'}
  try{
    const res=await fetch(service,{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal,headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:'statement',code})});
    if(!res.ok)throw Error();
    const d=await res.json();
    if(request!==controller||(!updating&&!modal.open))return;
    if(d.ok===false){leave();login('This code didn’t work. Check your latest email or ask us for a replacement.');return}
    if(!d.ok||!Array.isArray(d.leads)||!d.totals)throw Error();
    key=code;closeModal();show(d,false);
  }catch{
    if(request!==controller)return;
    const msg='We couldn’t reach the referral desk. Try again or email support@creet.in for your statement.';
    if(updating&&$('update')){$('update').textContent=msg+' Showing the previous figures.';$('refresh').disabled=false}
    else if($('login')){$('error').textContent=msg;$('submit').disabled=false;$('submit').textContent='Try again'}
  }finally{clearTimeout(timer);if(request===controller)request=null}
}
function stat(title,amount,note){return '<div><span>'+title+'</span><strong>'+money(amount)+'</strong><span>'+note+'</span></div>'}
function line(fields){return '<div class="line">'+fields.map(([label,value])=>'<div><small>'+safe(label)+'</small>'+safe(value)+'</div>').join('')+'</div>'}
function receipt(r){
  const label=r.balance?'Due by '+date(r.due):r.paid?'Paid '+date(r.paidOn):'No commission due';
  return '<div class="receipt-line"><div class="row"><b>'+safe(r.id)+' · Cleared '+date(r.date)+'</b><b>'+label+'</b></div>'+
    line([['Client payment',money(r.gross)],['GST',money(r.tax)],['Outside costs',money(r.cost)],['Refunds',money(r.refund)],['Eligible fees',money(r.eligible)],['Your 20%',money(r.commission)],['Paid to you',money(r.paid)],['Balance due',money(r.balance)]])+
    (r.adjustment?'<p>Adjustment for review · '+money(r.adjustment)+'. We’ll agree this with you separately.</p>':'')+'</div>';
}
function row(l,open){
  const items=[['Introduced',date(l.intro)],['Credit through',date(l.expiry)]];
  if(l.quote)items.push(['Quote issued',date(l.quote)],['Quote expires',date(l.until)]);
  if(l.accepted)items.push(['Accepted',date(l.accepted)]);
  items.push(['Last update',new Date(l.updated).toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'})]);
  const note={'In review':'We’re checking the introduction. We’ll email you when it’s confirmed or explain a conflict privately.',Declined:'This introduction didn’t qualify. Please check our email or ask us for details.',Expired:'The credit period ended without a recorded acceptance. Contact us if you have a written quote to check.',Closed:'This project didn’t go ahead.',Won:'The project was accepted. Commission is calculated when a payment clears.'};
  return '<details '+(open?'open':'')+'><summary><span>'+safe(l.business)+'<small>'+safe(l.id)+' · '+safe(l.kind)+'</small></span><span class="tag">'+safe(l.stage)+'</span><span class="pay">'+money(l.earned)+'<small>Commission earned</small></span></summary>'+
    line(items)+(l.receipts.length?l.receipts.map(receipt).join(''):'<p>'+safe(note[l.stage]||'No cleared payment recorded yet.')+'</p>')+
    (sample?'':'<p><a href="mailto:support@creet.in?subject='+encodeURIComponent('Question about '+l.id)+'">Ask about this referral</a></p>')+'</details>';
}
function show(d,preview){
  sample=preview;session=d;
  const t=d.totals;
  $('public').hidden=true;$('dashboard').hidden=false;$('access').hidden=true;$('logout').hidden=false;
  $('logout').textContent=preview?'Exit preview':'Sign out';
  $('dashboard').innerHTML=(preview?'<div class="notice"><b>Sample dashboard</b> · These are made-up records. <a class="under" href="#join">How to join</a></div>':'')+
    '<div class="row"><div><p class="eyebrow"><svg><use href="#marks"/></svg>'+safe(d.id)+'</p><h1>Your <em>referrals</em></h1></div><div class="controls">'+
    (preview?'<button class="under" id="back">Back to partners</button>':'<button class="under" id="refresh">Refresh</button>'+(d.active?'<button class="btn" id="new">Introduce a business ↗</button>':''))+'</div></div>'+
    '<p id="update" role="status">Statement as of '+date(d.today)+' IST · Terms '+safe(d.terms)+'</p>'+
    (!d.active?'<p>New introductions have ended. Existing referrals and payments remain visible.</p>':'')+
    '<div class="stats">'+stat('Still due to you',t.pending,t.next?'Next due '+date(t.next):'No outstanding payment')+stat('Commission earned',t.earned,'On '+money(t.received)+' in eligible fees')+stat('Paid to you',t.paid,'Completed transfers')+'</div>'+
    (t.overdue?'<p class="error">'+money(t.overdue)+' is past due. Email us with the receipt ID.</p>':'')+
    (t.adjustment?'<p>Refund adjustment under review · '+money(t.adjustment)+'. We don’t offset other earnings automatically.</p>':'')+
    '<h3>Introductions ('+d.leads.length+')</h3>'+(d.leads.length?d.leads.map((l,i)=>row(l,preview&&i===0)).join(''):'<p>No introductions recorded yet. Once we receive your email with the business copied in, we’ll log it here.</p>')+
    '<p class="fine">Each payment has its own 7-day deadline. All amounts are in INR. '+(preview?'':'This page signs out after 15 minutes of inactivity.')+'</p>';
  if($('new'))$('new').onclick=introduction;
  if($('refresh'))$('refresh').onclick=()=>fetchDesk(key);
  if($('back'))$('back').onclick=leave;
  window.scrollTo(0,0);$('dashboard').focus();resetTimer();
}
function resetTimer(){clearTimeout(timeout);if(key)timeout=setTimeout(()=>{leave();login('You were signed out after 15 minutes of inactivity.')},900000)}
function leave(){
  request?.abort();request=null;clearTimeout(timeout);key='';session=null;sample=false;
  closeModal();$('dashboard').replaceChildren();$('dashboard').hidden=true;$('public').hidden=false;$('access').hidden=false;$('logout').hidden=true;
  window.scrollTo(0,0);
}
function preview(){
 const r={id:'RC-001',date:'2027-01-03',gross:15000_00,tax:0,cost:0,eligible:15000_00,refund:0,commission:3000_00,due:'2027-01-10',paid:0,balance:3000_00};
 show({active:true,id:'Demo partner',today:'2027-01-05',terms:'v1, 16 Dec 2026',totals:{earned:3000_00,paid:0,received:15000_00,pending:3000_00,next:r.due},leads:[
 {id:'DEMO-01',business:'Coaching centre',kind:'Fee tracker',stage:'Won',intro:'2027-01-01',expiry:'2027-04-01',accepted:'2027-01-03',updated:'2027-01-03',earned:3000_00,receipts:[r]},
 {id:'DEMO-02',business:'Local bakery',kind:'Ordering website',stage:'Quoted',intro:'2027-01-02',expiry:'2027-04-02',quote:'2027-01-04',until:'2027-01-20',updated:'2027-01-04',earned:0,receipts:[]}
 ]},true);
}
function route(){
 const dest=location.hash.slice(1);
 if(session)leave();
 if(dest==='desk'){clearHash();login()}
 else if(dest==='sample'){clearHash();preview()}
 else if(dest==='join'){clearHash();join()}
 else if(dest)document.getElementById(dest)?.scrollIntoView();
}
$('logout').onclick=leave;
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',leave);
for(const e of ['pointerdown','keydown','scroll'])window.addEventListener(e,resetTimer,{passive:true});
route();
