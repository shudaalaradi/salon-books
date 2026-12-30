'use strict';
const URL_='https://hlrhpmsfcvamljjbiljo.supabase.co',KEY='sb_publishable_jSjN78kc7_IV6xYf7FVhTw_S0SX7xjh',SK='salon-books-session';
const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const CATS=['إيجار','منتجات ومستلزمات','كهرباء وماء','اتصالات','صيانة','تسويق','رسوم حكومية','أخرى'];
const PAY=['كي نت','فيزا','تحويل بنكي','رابط','كاش'];
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuwait'}).format(new Date());
// شاشة الكاش بلغتين (الباقي عربي)
let EN=false;try{EN=localStorage.getItem('salon-books-en')==='1'}catch{}
const ENM=['January','February','March','April','May','June','July','August','September','October','November','December'];
const ENC={'إيجار':'Rent','منتجات ومستلزمات':'Products and supplies','كهرباء وماء':'Electricity and water','اتصالات':'Phone and internet','صيانة':'Maintenance','تسويق':'Marketing','رسوم حكومية':'Government fees','أخرى':'Other'};
const en=()=>EN&&ME?.role==='cash',L=(a,e)=>en()?e:a;
let ME=null,CD=null;
let Y=+today().slice(0,4),M=+today().slice(5,7),tab='sum',D=null,seq=0;
const mk=(m=M,y=Y)=>`${y}-${pad(m)}-01`,mname=k=>`${MN[+k.slice(5,7)-1]} ${k.slice(0,4)}`;
const fmt=f=>(f<0?'-':'')+(Math.abs(f)/1000).toLocaleString('en-US',{minimumFractionDigits:3,maximumFractionDigits:3});
const kd=f=>`<span class="n${f<0?' neg':''}">${fmt(f)}</span>`;
// يقبل ٠١٢ و 1,200 و ١٢٫٥ — ويرفض أي شي مو واضح بدل ما يخمّن
function fils(s){
  s=String(s).trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.').replace(/٬/g,',').replace(/\s/g,'');
  if(s==='')return null;
  if(/^\d{1,3}(,\d{3})+(\.\d{1,3})?$/.test(s))s=s.replace(/,/g,'');
  const m=/^(\d{1,9})(?:\.(\d{1,3}))?$/.exec(s);if(!m)return NaN;
  return +m[1]*1000+ +((m[2]||'').padEnd(3,'0'));
}
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));

/* الدخول */
let S=null;try{S=JSON.parse(localStorage.getItem(SK))}catch{}
const keep=s=>{S=s;try{s?localStorage.setItem(SK,JSON.stringify(s)):localStorage.removeItem(SK)}catch{}};
async function http(path,opt={}){
  let r;try{r=await fetch(URL_+path,{method:'POST',...opt,headers:{apikey:KEY,'content-type':'application/json',...(opt.headers||{})}})}catch{throw Error('OFFLINE')}
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch{}
  if(!r.ok){const e=Error(j?.message||j?.msg||j?.error_description||'HTTP '+r.status);e.status=r.status;e.code=j?.error_code||j?.code;throw e}return j}
async function token(kind,body){const j=await http('/auth/v1/token?grant_type='+kind,{body:JSON.stringify(body)});
  keep({a:j.access_token,r:j.refresh_token,x:Date.now()+(j.expires_in-60)*1000})}
let ref=null;
const renew=()=>ref||=token('refresh_token',{refresh_token:S.r}).finally(()=>ref=null);
async function call(fn,args={},again){
  if(!S)throw Error('LOGIN');
  try{if(Date.now()>S.x)await renew();
    return await http('/rest/v1/rpc/'+fn,{body:JSON.stringify(args),headers:{authorization:'Bearer '+S.a}})}
  catch(e){if(e.status===401&&!again){await renew();return call(fn,args,1)}
    if(e.code==='refresh_token_not_found'||e.code==='refresh_token_already_used'||e.code==='session_not_found'||e.status===401){keep(null);show();throw Error('LOGIN')}throw e}}
function why(e){const m=e.message||'';
  if(en()){return m==='OFFLINE'?'No internet. Nothing was saved. Try again.':m==='LOGIN'?'Please log in again.':m.includes('CONFLICT')?'Someone changed this entry. Close and open it again.':m.includes('NOT_ALLOWED')?'This account has no access.':'Error: '+m}
  if(m.includes('HAS_OPEN'))return 'الرصيد الافتتاحي مسجل من قبل. عدلوه من القائمة.';
  if(m==='OFFLINE')return 'ماكو إنترنت، ما انحفظ شي. جربي مرة ثانية.';
  if(m==='LOGIN')return 'انتهى الدخول. سجلي دخول مرة ثانية.';
  if(m.includes('CONFLICT'))return 'شخص ثاني عدّل هالرقم قبل شوي. سكري وافتحي من جديد عشان تشوفين آخر رقم.';
  if(m.includes('NOT_ALLOWED'))return 'هالحساب ما له صلاحية على الدفاتر.';
  if(m.includes('NOT_EMPTY'))return 'هالشهر فيه رواتب مسجلة.';
  if(m.includes('NO_USER'))return 'ما لقيت حساب بهالإيميل. لازم ينشأ أول من Supabase.';
  if(e.code==='invalid_credentials')return 'الإيميل أو كلمة السر غلط.';
  if(e.code==='PGRST202')return 'قاعدة البيانات مو جاهزة. لازم يتشغل ملف salon-books.sql أول.';
  return 'صار خطأ: '+m}
let tt;function toast(s){const t=$('#toast');t.textContent=s;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3500)}

/* الحسابات */
const month=k=>D.months.find(m=>m.month===k)||{month:k};
const sum=(a,k)=>a.filter(x=>x.month===k).reduce((t,x)=>t+x.amount,0);
function calc(k){const m=month(k),e=sum(D.expenses,k),s=sum(D.salaries,k);
  const paid=(m.sales||0)+(m.gift||0)-(m.redeemed||0),split=(m.visa||0)+(m.mastercard||0)+(m.link||0)+(m.cash||0);
  return{m,e,s,sales:m.sales||0,net:(m.sales||0)-e-s,paid,split,diff:paid-(m.bank||0)-(m.undeposited||0),has:m.sales!=null||e||s}}

/* الشاشات */
const row=(a,b,c='')=>`<div class="row ${c}"><span>${a}</span>${b}</div>`;
const V={
sum(){const all=MN.map((_,i)=>calc(mk(i+1))),T=k=>all.reduce((t,x)=>t+x[k],0),c=calc(mk());
  return `<div class="net"><small>صافي ${mname(mk())}</small><strong>${kd(c.net)} <i>د.ك</i></strong>
  ${c.has&&!c.s?'<small>قبل الرواتب، ما تسجلت رواتب لهالشهر.</small>':''}</div>
  <div class="tbl">${row('مبيعات فريشا',kd(c.sales))}${row('المصروفات',kd(-c.e))}${row('الرواتب',kd(-c.s))}</div>
  <button class="btn w" data-a="month">تعبئة أرقام ${MN[M-1]}</button>
  <h2>سنة ${Y}</h2><div class="tbl">${all.map((x,i)=>`<button class="row${i+1===M?' cur':''}" data-a="go" data-i="${i+1}"><span>${MN[i]}${x.has?`<small>مبيعات <span class="n">${fmt(x.sales)}</span></small>`:''}</span>${x.has?kd(x.net):'<span class="lbl">فاضي</span>'}</button>`).join('')}
  ${row('الإجمالي<small>مبيعات <span class="n">'+fmt(T('sales'))+'</span></small>',kd(T('net')),'sum')}</div>
  <button class="btn alt w" data-a="xlsx">تنزيل إكسل لسنة ${Y}</button>`},
exp(){const k=mk(),a=D.expenses.filter(x=>x.month===k),by={};a.forEach(x=>by[x.category]=(by[x.category]||0)+x.amount);
  return `<div class="head"><h2>المصروفات</h2><button class="btn" data-a="exp">إضافة مصروف</button></div>
  <div class="tbl">${a.length?a.map(x=>`<button class="row" data-a="exp" data-id="${x.id}"><span>${esc(x.item)}<small>${[x.category,x.method,x.date.split('-').reverse().join('/'),x.by].filter(Boolean).map(esc).join(' · ')}</small></span>${kd(x.amount)}</button>`).join('')+row('الإجمالي',kd(sum(a,k)),'sum'):'<p class="empty">ما فيه مصروفات مسجلة لهالشهر.</p>'}</div>
  ${a.length>1?`<h2>حسب التصنيف</h2><div class="tbl">${Object.entries(by).sort((p,q)=>q[1]-p[1]).map(([n,v])=>row(esc(n),kd(v))).join('')}</div>`:''}`},
sal(){const k=mk(),a=D.salaries.filter(x=>x.month===k),p=M>1&&D.salaries.some(x=>x.month===mk(M-1));
  return `<div class="head"><h2>الرواتب</h2><button class="btn" data-a="sal">إضافة راتب</button></div>
  <div class="tbl">${a.length?a.map(x=>`<button class="row" data-a="sal" data-id="${x.id}"><span>${esc(x.employee)}<small>${[x.date.split('-').reverse().join('/'),x.note,x.by].filter(Boolean).map(esc).join(' · ')}</small></span>${kd(x.amount)}</button>`).join('')+row('الإجمالي',kd(sum(a,k)),'sum'):'<p class="empty">ما فيه رواتب مسجلة لهالشهر.</p>'}</div>
  ${!a.length&&p?`<button class="btn alt w" data-a="copy">نسخ رواتب ${MN[M-2]}</button>`:''}`},
rec(){const c=calc(mk()),m=c.m,ready=m.sales!=null&&m.bank!=null,big=Math.abs(c.diff)>c.paid*.03;
  return `<div class="head"><h2>المطابقة</h2><button class="btn" data-a="rec">تعبئة</button></div>
  <div class="tbl">${row('مبيعات فريشا',kd(c.sales))}${row('بطاقات هدايا وإكراميات',kd(m.gift||0))}${row('استبدال بطاقات هدايا',kd(-(m.redeemed||0)))}${row('المدفوع فعليًا',kd(c.paid),'sum')}
  ${row('دخل البنك<small>نقاط بيع وتحويلات</small>',kd(m.bank||0))}${row('كاش غير مودع',kd(m.undeposited||0))}${row('الفرق المتبقي<small>عمولات وتسويات</small>',kd(c.diff),'sum')}</div>
  ${!ready?'<p class="tag warn">عبّي مبيعات فريشا ودخل البنك عشان تطلع المطابقة.</p>':big?'<p class="tag warn">الفرق أكثر من 3% من المدفوع. راجعوا الكاش والتسويات المتأخرة آخر الشهر.</p>':'<p class="tag good">الفرق صغير، أقل من 3% من المدفوع.</p>'}
  ${m.sales!=null&&c.split&&c.split!==c.paid?`<p class="tag warn">مجموع فيزا وماستركارد ورابط وكاش <span class="n">${fmt(c.split)}</span>، والمدفوع <span class="n">${fmt(c.paid)}</span>. المفروض يتساوون.</p>`:''}
  ${m.cash!=null&&mc(mk())?.cin&&mc(mk()).cin!==m.cash?`<p class="tag warn">كاش فريشا <span class="n">${fmt(m.cash)}</span>، والمسجل في الصندوق <span class="n">${fmt(mc(mk()).cin)}</span>. المفروض يتساوون.</p>`:''}
  ${m.bank_balance!=null?`<div class="tbl">${row('رصيد البنك آخر الشهر',kd(m.bank_balance))}</div>`:''}`},
more(){return `<h2>منو يقدر يدخل</h2><div class="tbl" id="ppl"><p class="empty">جاري التحميل</p></div>
  ${D.me.is_admin?'<button class="btn alt w" data-a="person">إضافة شخص</button>':''}
  <h2>آخر التعديلات</h2><div class="tbl" id="log"><p class="empty">جاري التحميل</p></div>
  <h2>حسابي</h2><p class="lbl">${esc(D.me.name)}</p><button class="btn alt w" data-a="pass">تغيير كلمة السر</button><button class="btn alt w" data-a="out">تسجيل خروج</button>`}};
V.cash=()=>{if(!CD||CD.k!==mk())return `<p class="empty">${L('جاري التحميل','Loading')}</p>`;
  const a=CD.rows,full=ME.role==='full',KN={open:L('رصيد افتتاحي','Opening balance'),in:L('كاش داخل','Cash in'),deposit:L('إيداع بالبنك','Bank deposit')};
  const cat=c=>en()?ENC[c]||c:c,end=CD.start+a.reduce((t,x)=>t+x.delta,0),s=k=>a.filter(x=>x.kind===k).reduce((t,x)=>t+x.amount,0);
  const line=x=>`<span>${esc(x.kind==='out'?x.item:KN[x.kind])}<small>${[x.kind==='out'?cat(x.category):'',x.date.split('-').reverse().join('/'),x.note,x.by].filter(Boolean).map(esc).join(' · ')}</small></span>${kd(x.delta)}`;
  return `<div class="net"><small>${L('الموجود في الصندوق الحين','Cash in the box now')}</small><strong>${kd(CD.balance)} <i>${L('د.ك','KD')}</i></strong></div>
  <div class="three"><button class="btn" data-a="cash" data-k="in">${L('كاش داخل','Cash in')}</button><button class="btn alt" data-a="cash" data-k="out">${L('مصروف كاش','Cash expense')}</button><button class="btn alt" data-a="cash" data-k="deposit">${L('إيداع بالبنك','Bank deposit')}</button></div>
  ${full&&!CD.has_open?'<button class="btn alt w" data-a="cash" data-k="open">تسجيل الرصيد الافتتاحي للصندوق</button>':''}
  <h2>${L('حركات '+MN[M-1],ENM[M-1]+' entries')}</h2><div class="tbl">${row(L('رصيد أول الشهر','Start of month'),kd(CD.start))}
  ${a.length?a.map(x=>x.can_edit?`<button class="row" data-a="cash" data-k="${x.kind}" data-id="${x.id}">${line(x)}</button>`:`<div class="row">${line(x)}</div>`).join(''):`<p class="empty">${L('ما فيه حركات كاش لهالشهر.','No cash entries this month.')}</p>`}
  ${row(L('رصيد آخر الشهر','End of month'),kd(end),'sum')}</div>
  <h2>${L('مجموع الشهر','Month totals')}</h2><div class="tbl">${row(L('كاش داخل','Cash in'),kd(s('in')))}${row(L('مصروفات كاش','Cash expenses'),kd(-s('out')))}${row(L('إيداعات بالبنك','Bank deposits'),kd(-s('deposit')))}</div>
  ${full?'':`<h2>${L('حسابي','My account')}</h2><button class="btn alt w" data-a="lang">${EN?'العربية':'English'}</button><button class="btn alt w" data-a="out">${L('تسجيل خروج','Log out')}</button>`}`};
const TABS=[['sum','الملخص','M4 19V9m5 10V5m5 14v-7m5 7V8'],['exp','المصروفات','M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'],['sal','الرواتب','M3 7h18v11H3zM12 15a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5'],['cash','الكاش','M4 7h15v12H4zM4 7l11-3v3M15 13h4'],['rec','المطابقة','M4 8h14l-3-3M20 16H6l3 3'],['more','المزيد','M5 12h.01M12 12h.01M19 12h.01']];
const period=()=>$('#per').textContent=`${L(MN,ENM)[M-1]} ${Y}`;
function draw(){const c=ME?.role==='cash';document.documentElement.lang=L('ar','en');document.documentElement.dir=L('rtl','ltr');$('header h1').textContent=c?L('كاش الصالون','Salon cash'):'دفاتر الصالون';$('nav').hidden=c;
  period();if(c)tab='cash';else if(!D)return;$('#m').innerHTML=V[tab]();if(c)return;
  $('#tabs').innerHTML=TABS.map(([k,n,d])=>`<button data-t="${k}"${k===tab?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</button>`).join('');
  if(tab==='more')more()}
async function cash(){const k=mk(),n=++seq;const d=await call('dft_cash_load',{p_month:k});if(n!==seq&&k!==mk())return;CD={...d,k};ME=d.me;if(tab==='cash')draw()}
const FN={sales:'مبيعات فريشا',visa:'فيزا',mastercard:'ماستركارد',link:'رابط دفع',cash:'كاش',bank:'دخل البنك',bank_balance:'رصيد البنك',gift:'بطاقات هدايا وإكراميات',redeemed:'استبدال بطاقات',undeposited:'كاش غير مودع',amount:'المبلغ',item:'البند',employee:'الموظفة',category:'التصنيف',method:'طريقة الدفع',date:'التاريخ',month:'الشهر',note:'الملاحظة'};
const val=(k,v)=>v==null||v===''?'فاضي':k==='month'?mname(v):typeof v==='number'?`<span class="n">${fmt(v)}</span>`:esc(v);
async function more(){try{const[p,l]=await Promise.all([call('dft_people'),call('dft_history')]);if(tab!=='more')return;
  $('#ppl').innerHTML=p.map(x=>`<div class="row"><span>${esc(x.name)}<small><span dir="ltr">${esc(x.email)}</span> · ${x.role==='cash'?'الكاش فقط':'كل الدفاتر'}</small></span>${D.me.is_admin&&!x.is_admin?`<button class="btn del" data-a="kick" data-id="${x.id}" data-n="${esc(x.name)}">إزالة</button>`:''}</div>`).join('');
  $('#log').innerHTML=l.filter(x=>x.who_name).map(x=>{const r=x.new||x.old,what=x.tbl==='dft_months'?'أرقام '+mname(r.month):x.tbl==='dft_cash'?{open:'رصيد افتتاحي للكاش',in:'كاش داخل',deposit:'إيداع بالبنك'}[r.kind]:x.tbl==='dft_expenses'?'مصروف: '+esc(r.item):'راتب: '+esc(r.employee);
    const act={insert:'أضاف',update:'عدّل',delete:'حذف'}[x.action];
    const ch=x.action==='update'?Object.keys(FN).filter(k=>x.old[k]!==x.new[k]&&k in x.new).map(k=>`${FN[k]}: ${val(k,x.old[k])} ← ${val(k,x.new[k])}`).join('<br>'):r.amount?val('amount',r.amount):'';
    if(x.action==='update'&&!ch)return'';
    return `<div class="row"><span>${esc(x.who_name)} · ${act} ${what}<small>${ch?ch+'<br>':''}${new Date(x.at).toLocaleString('en-GB',{timeZone:'Asia/Kuwait',dateStyle:'short',timeStyle:'short'})}</small></span></div>`}).join('')||'<p class="empty">ما فيه تعديلات للحين.</p>';
 }catch(e){if(tab==='more'&&$('#log'))$('#log').innerHTML=`<p class="empty">${esc(why(e))}</p>`}}
async function load(quiet){let n=++seq;const y=Y;try{if(!ME)ME=await call('dft_me');
  if(ME.role==='cash'){tab='cash';await cash();return}
  if(n!==seq)return;
  const d=await call('dft_load',{p_year:y});if(n!==seq||y!==Y)return;D=d;ME=d.me;draw();if(tab==='cash')await cash()}
  catch(e){if(e.message==='LOGIN')return;if(e.message.includes('NOT_ALLOWED')){keep(null);show(why(e));return}
    if(quiet&&(D||CD))return;D=null;CD=null;period();$('#tabs').innerHTML='';$('#m').innerHTML=`<p class="tag warn">${esc(why(e))}</p><button class="btn w" data-a="retry">${L("إعادة المحاولة","Try again")}</button>`}}
function move(d){const y=Y;M+=d;if(M>12){M=1;Y++}if(M<1){M=12;Y--}if(ME?.role==='cash'){draw();load();return}if(y!==Y){D=null;period();$('#m').innerHTML='<p class="empty">جاري التحميل</p>';load()}else{draw();if(tab==='cash')load(true)}}

/* النماذج */
const dlg=$('#dlg');
const amt=(n,l,v,rq)=>`<label>${l}<input class="amt" name="${n}" inputmode="decimal" autocomplete="off" placeholder="0.000" value="${v==null?'':(v/1000).toFixed(3)}"${rq?' required':''}></label>`;
const opts=(a,v)=>(v&&!a.includes(v)?[v,...a]:a).map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('');
const mopts=k=>{const y=+k.slice(0,4),o=[];for(let i=-1;i<13;i++){const d=new Date(Date.UTC(y,i,1));o.push(d.toISOString().slice(0,8)+'01')}return o.map(x=>`<option value="${x}"${x===k?' selected':''}>${mname(x)}</option>`).join('')};
function form(title,body,save,{del,ok=L('حفظ','Save')}={}){
  dlg.innerHTML=`<form novalidate><h2>${title}</h2>${body}<p class="err" role="alert"></p><div class="acts"><button class="btn">${ok}</button><button type="button" class="btn alt" data-x>${L('إلغاء','Cancel')}</button>${del?`<button type="button" class="btn del" data-d>${L('حذف','Delete')}</button>`:''}</div></form>`;
  const f=dlg.firstChild,er=f.querySelector('.err');let armed=0,busy=0;
  const run=async g=>{if(busy)return;busy=1;er.textContent='';f.querySelectorAll('.acts .btn').forEach(b=>b.disabled=true);
    try{await g();dlg.close();CD=null;await load(true)}catch(e){er.textContent=e.say||why(e)}finally{busy=0;f.querySelectorAll('.acts .btn').forEach(b=>b.disabled=false)}};
  f.onsubmit=e=>{e.preventDefault();run(()=>save(read(f)))};
  f.querySelector('[data-x]').onclick=()=>dlg.close();
  if(del)f.querySelector('[data-d]').onclick=e=>{if(!armed){armed=1;e.target.textContent=L('أكيد؟ احذف','Sure? Delete');return}run(del)};
  dlg.showModal()}
const say=s=>Object.assign(Error(s),{say:s});
function read(f){const o={};for(const i of f.elements){if(!i.name)continue;const n=i.closest('label').firstChild.textContent;
  let v=i.value.trim();if(i.classList.contains('amt')){v=fils(v);if(Number.isNaN(v)){i.focus();throw say(L(`مبلغ «${n}» مو واضح. اكتبيه مثل 12.500`,'The amount is not clear. Write it like 12.500'))}}
  if(i.required&&(v===''||v==null||v===0)){i.focus();throw say(L(`«${n}» مطلوب.`,`${n} is required.`))}o[i.name]=v===''?null:v}return o}
const saveMonth=(m,o)=>call('dft_save_month',{p_month:m.month,p:o,p_seen:m.updated_at||null});
const mc=k=>D.cash.find(c=>c.month===k);
const A={
lang(){EN=!EN;try{localStorage.setItem('salon-books-en',EN?'1':'0')}catch{}draw()},
cash(b){const k=b.dataset.k,x=CD.rows.find(e=>e.id===b.dataset.id),id=x?.id||uuid(),m=mk(),d=x?.date||(today().startsWith(m.slice(0,7))?today():m);
  const T={open:'الرصيد الافتتاحي للصندوق',in:L('كاش داخل','Cash in'),out:L('مصروف من الكاش','Cash expense'),deposit:L('إيداع بالبنك','Bank deposit')}[k];
  const cats=(x&&!CATS.includes(x.category)?[x.category]:[]).concat(CATS).map(c=>`<option value="${esc(c)}"${x?.category===c?' selected':''}>${esc(en()?ENC[c]||c:c)}</option>`).join('');
  form(T,(k==='out'?`<label>${L('البند','What was it for')}<input name="item" required value="${esc(x?.item)}"></label><label>${L('التصنيف','Category')}<select name="category" required>${x?'':`<option value="">${L('اختاري','Choose')}</option>`}${cats}</select></label>`:'')+`<div class="two">${amt('amount',L('المبلغ د.ك','Amount KD'),x?.amount,1)}<label>${L('التاريخ','Date')}<input type="date" name="date" required value="${d}"></label></div><label>${L('ملاحظات','Notes')}<input name="note" value="${esc(x?.note)}"></label>${ME.role==='cash'?`<p class="lbl">${L('تأكدي من المبلغ. بعد الحفظ التعديل عند الإدارة فقط.','Check the amount. After saving, only management can change it.')}</p>`:''}`,
  o=>call('dft_cash_save',{p:{...o,id,kind:k},p_seen:x?.updated_at||null}),{del:x&&(()=>call('dft_cash_delete',{p_kind:k,p_id:id,p_seen:x.updated_at}))})},
go(b){M=+b.dataset.i;draw();scrollTo(0,0)},retry(){load()},
month(){const m=month(mk()),c=mc(m.month);form('أرقام '+mname(m.month),amt('sales','مبيعات فريشا',m.sales)+`<div class="two">${amt('visa','فيزا',m.visa)}${amt('mastercard','ماستركارد',m.mastercard)}${amt('link','رابط دفع',m.link)}${amt('cash','كاش',m.cash??c?.cin)}</div>`+amt('bank','دخل البنك (نقاط بيع وتحويلات)',m.bank)+amt('bank_balance','رصيد البنك آخر الشهر',m.bank_balance)+(c?.cin?`<p class="lbl">الكاش المسجل في الصندوق لهالشهر <span class="n">${fmt(c.cin)}</span></p>`:'')+`<label>ملاحظة<input name="note" value="${esc(m.note)}"></label>`,o=>saveMonth(m,o))},
rec(){const m=month(mk()),c=mc(m.month),left=c?(c.cin||0)-(c.dep||0):null;form('مطابقة '+mname(m.month),amt('sales','مبيعات فريشا',m.sales)+amt('gift','بطاقات هدايا وإكراميات',m.gift)+amt('redeemed','استبدال بطاقات هدايا (ينطرح)',m.redeemed)+amt('bank','دخل البنك (نقاط بيع وتحويلات)',m.bank)+amt('undeposited','كاش غير مودع',m.undeposited??(left!=null&&left>=0?left:m.cash)),o=>saveMonth(m,o))},
exp(b){const x=D.expenses.find(e=>e.id===b.dataset.id),id=x?.id||uuid(),k=x?.month||mk(),d=x?.date||(today().startsWith(k.slice(0,7))?today():k);
  form(x?'تعديل مصروف':'مصروف جديد',`<label>البند<input name="item" required value="${esc(x?.item)}"></label><div class="two">${amt('amount','المبلغ د.ك',x?.amount,1)}<label>التصنيف<select name="category" required>${x?'':'<option value="">اختاري</option>'}${opts(CATS,x?.category)}</select></label><label>التاريخ<input type="date" name="date" required value="${d}"></label><label>يتبع شهر<select name="month">${mopts(k)}</select></label></div><label>طريقة الدفع<select name="method"><option value="">غير محدد</option>${opts(PAY,x?.method)}</select></label><label>ملاحظات<input name="note" value="${esc(x?.note)}"></label><p class="lbl">الرواتب تنسجل في قسم الرواتب، مو هني.</p>`,
  o=>call('dft_save_expense',{p:{...o,id},p_seen:x?.updated_at||null}),{del:x&&(()=>call('dft_delete',{p_kind:'expense',p_id:id,p_seen:x.updated_at}))});
  if(!x)dlg.querySelector('[name=date]').onchange=e=>{const v=e.target.value.slice(0,7)+'-01',s=dlg.querySelector('[name=month]');if([...s.options].some(q=>q.value===v))s.value=v}},
sal(b){const x=D.salaries.find(e=>e.id===b.dataset.id),id=x?.id||uuid(),k=x?.month||mk(),d=x?.date||(today().startsWith(k.slice(0,7))?today():k);
  form(x?'تعديل راتب':'راتب جديد',`<label>الموظفة<input name="employee" required list="emps" autocomplete="off" value="${esc(x?.employee)}"></label><datalist id="emps">${D.employees.map(e=>`<option value="${esc(e)}">`).join('')}</datalist>${amt('amount','المبلغ د.ك',x?.amount,1)}<div class="two"><label>راتب شهر<select name="month">${mopts(k)}</select></label><label>تاريخ الدفع<input type="date" name="date" required value="${d}"></label></div><label>ملاحظات<input name="note" value="${esc(x?.note)}"></label>`,
  o=>call('dft_save_salary',{p:{...o,id},p_seen:x?.updated_at||null}),{del:x&&(()=>call('dft_delete',{p_kind:'salary',p_id:id,p_seen:x.updated_at}))})},
copy(){const k=mk(),d=today().startsWith(k.slice(0,7))?today():k;form(`نسخ رواتب ${MN[M-2]} إلى ${MN[M-1]}`,`<label>تاريخ الدفع<input type="date" name="date" required value="${d}"></label><p class="lbl">بعد النسخ تقدرين تعدلين أي راتب.</p>`,o=>call('dft_copy_salaries',{p_month:k,p_date:o.date}),{ok:'نسخ'})},
person(){form('إضافة شخص','<p class="lbl">أنشئي حسابه أول من Supabase، بعدين اكتبي نفس الإيميل هني.</p><label>الاسم<input name="name" required></label><label>الإيميل<input name="email" type="email" dir="ltr" required></label><label>الصلاحية<select name="role"><option value="full">كل الدفاتر</option><option value="cash">الكاش فقط</option></select></label>',o=>call('dft_add_person',{p_email:o.email,p_name:o.name,p_role:o.role}),{ok:'إضافة'})},
kick(b){form('إزالة '+esc(b.dataset.n),'<p>ما يقدر يشوف الدفاتر بعدها. الأرقام اللي سجلها تبقى.</p>',()=>call('dft_remove_person',{p_id:b.dataset.id}),{ok:'إزالة'})},
pass(){form('تغيير كلمة السر',`${D.me.is_admin?'<p class="lbl">هذي نفس كلمة السر حق نظام الصالون، فراح تتغير هناك بعد.</p>':''}<label>كلمة السر الجديدة<input type="password" name="p" autocomplete="new-password" dir="ltr" required></label>`,async o=>{if(o.p.length<8)throw say('لازم 8 أحرف أو أكثر.');if(Date.now()>S.x)await renew();await http('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:o.p}),headers:{authorization:'Bearer '+S.a}});toast('تغيرت كلمة السر')})},
async out(){try{await http('/auth/v1/logout?scope=local',{headers:{authorization:'Bearer '+S.a}})}catch{}keep(null);show()},
async xlsx(){try{if(!window.XLSX)await new Promise((y,n)=>{const s=document.createElement('script');s.src='xlsx.js';s.onload=y;s.onerror=()=>n(Error('OFFLINE'));document.head.append(s)});book(await Promise.all(MN.map((_,i)=>call('dft_cash_load',{p_month:mk(i+1)}))))}catch(e){toast(why(e))}}};
function book(cs){const X=window.XLSX,wb=X.utils.book_new();wb.Workbook={Views:[{RTL:true}]};
  const add=(n,rows,w)=>{const s=X.utils.aoa_to_sheet(rows);s['!cols']=w.map(c=>({wch:c}));for(const a in s)if(a[0]!=='!'&&s[a].t==='n')s[a].z='#,##0.000';X.utils.book_append_sheet(wb,s,n)};
  const q=v=>v==null?null:v/1000,ks=MN.map((_,i)=>mk(i+1)),C=ks.map(calc);
  const R=C.map(c=>[mname(c.m.month),...['sales','visa','mastercard','link','cash','bank'].map(k=>q(c.m[k])),q(c.e),q(c.s),q(c.net),q(c.m.bank_balance),c.m.note]);
  const T=['الإجمالي'];for(let i=1;i<10;i++)T.push(Math.round(R.reduce((t,r)=>t+(r[i]||0),0)*1000)/1000);
  add('الملخص الشهري',[['الشهر','مبيعات فريشا','فيزا','ماستركارد','رابط دفع','كاش','دخل البنك','إجمالي المصروفات','رواتب','صافي الشهر','رصيد البنك آخر الشهر','ملاحظة'],...R,T],[16,14,12,12,12,12,14,16,12,14,20,30]);
  const o=a=>[...a].sort((p,r)=>p.date<r.date?-1:1);
  add('المصروفات',[['التاريخ','البند','التصنيف','المبلغ د.ك','طريقة الدفع','الشهر','ملاحظات','سجله'],...o(D.expenses).map(x=>[x.date,x.item,x.category,q(x.amount),x.method,mname(x.month),x.note,x.by])],[12,30,20,14,14,16,30,12]);
  add('الرواتب',[['التاريخ','الموظفة','المبلغ د.ك','الشهر','ملاحظات','سجله'],...o(D.salaries).map(x=>[x.date,x.employee,q(x.amount),mname(x.month),x.note,x.by])],[12,22,14,16,30,12]);
  add('المطابقة',[['الشهر','مبيعات فريشا','بطاقات هدايا وإكراميات','استبدال بطاقات هدايا','المدفوع فعليًا','دخل البنك','كاش غير مودع','الفرق المتبقي'],...C.map(c=>[mname(c.m.month),q(c.sales),q(c.m.gift||0),-q(c.m.redeemed||0),q(c.paid),q(c.m.bank||0),q(c.m.undeposited||0),q(c.diff)])],[16,14,22,20,14,14,14,14]);
  let bal=cs[0].start;const CR=cs.flatMap(c=>[...c.rows].reverse()).map(x=>[x.date,{open:'رصيد افتتاحي',in:'كاش داخل',out:'مصروف',deposit:'إيداع بالبنك'}[x.kind],x.item,q(x.delta),q(bal+=x.delta),x.note,x.by]);
  add('الكاش',[['التاريخ','النوع','البند','المبلغ د.ك','الرصيد بعدها','ملاحظات','سجله'],...CR],[12,16,26,14,14,30,12]);
  X.writeFile(wb,`دفاتر الصالون ${Y}.xlsx`)}

/* التشغيل */
function show(msg){const on=!!S;if(!on){D=CD=ME=null;tab='sum';document.documentElement.dir='rtl';document.documentElement.lang='ar'}$('#m').innerHTML='';$('#login').hidden=on;$('#app').hidden=!on;if(dlg.open)dlg.close();$('#lf .err').textContent=msg||'';if(on)load()}
$('#lf').onsubmit=async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;f.querySelector('.err').textContent='';
  try{await token('password',{email:f.email.value.trim(),password:f.password.value});f.password.value='';tab='sum';show()}catch(x){f.querySelector('.err').textContent=why(x)}b.disabled=false};
document.addEventListener('click',e=>{const t=e.target.closest('[data-t]'),a=e.target.closest('[data-a]');if(t){tab=t.dataset.t;draw();scrollTo(0,0);if(tab==='cash')load(true)}else if(a)A[a.dataset.a](a)});
$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S&&!dlg.open)load(true)});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
show();
