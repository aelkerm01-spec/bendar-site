const m=document.getElementById('m');
let db,list=[];
const SECTIONS=[
['Health – الصحة','#0b7285','👨‍⚕️ طبيب,🏥 عيادة,💊 صيدلية,🔬 معمل تحاليل,👩‍⚕️ تمريض'],
['Shops – المحلات','#9c36b5','🛒 بقالة وسوبر ماركت,🥩 لحوم ودواجن,🥦 خضار وفاكهة,🥖 مخابز وحلويات,👨‍🍳 مطاعم وكافيهات,👕 ملابس,🧱 مواد بناء,🏪 محلات أخرى'],
['Craftsmen – الصنايعية','#b9480f','👨‍🔧 سباك,💡 كهربائي,🪚 نجار,👨‍🏭 حداد,👨‍🎨 نقاش,👷 بناء ومحارة,❄️ تكييف وأجهزة,🔧 ميكانيكي,📱 صيانة موبايل,🧵 خياط,👷 عمال يومية'],
['Transport – المواصلات','#1864ab','🚕 سائق,🛺 توك توك,🚚 نقل بضائع'],
['Sports – الرياضة','#c92a2a','🏋️ جيم,⚽ ملاعب,👟 أدوات رياضية'],
['Education – التعليم','#2b7a3d','👨‍🏫 مدرس,🏫 سنتر تعليمي,📖 تحفيظ قرآن']];
const split=x=>{const i=x.indexOf(' ');return [x.slice(0,i),x.slice(i+1)]};
const catSelect=v=>`<select name="category" required><option value="">اختر القسم</option>${SECTIONS.map(([t,,l])=>`<optgroup label="${t}">${l.split(',').map(x=>{const n=split(x)[1];return `<option ${n===v?'selected':''}>${n}</option>`}).join('')}</optgroup>`).join('')}</select>`;
let sel='';
const TYPES={clinic:'عيادة',pharmacy:'صيدلية',workshop:'ورشة',shop:'محل',home:'من المنزل',mobile:'خدمة متنقلة',office:'مكتب أو مركز'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const opts=(o,v)=>Object.entries(o).map(([k,t])=>`<option value="${k}" ${k===v?'selected':''}>${t}</option>`).join('');
const fail=e=>{if(e)alert('لم تتم العملية: '+(Object.entries(DBMSG).find(([k])=>e.message.includes('"'+k+'"'))?.[1]||e.message));return !!e};

function card(p){
 const wa=p.whatsapp?`<a class="btn" href="https://wa.me/2${esc(p.phone)}">WhatsApp</a>`:'';
 const go=p.lat!=null?`<a class="btn" target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=${+p.lat},${+p.lng}">الاتجاهات</a>`:'';
 return `<article><h3>${esc(p.name)}</h3><div>${esc(p.category)} ${esc(p.specialty)} (${TYPES[p.place_type]})</div>
 <div>${[p.street,p.building,p.landmark&&'بجوار '+p.landmark,p.directions_text].filter(Boolean).map(esc).join('، ')}</div>
 ${p.areas?`<div>مناطق الخدمة: ${esc(p.areas)}</div>`:''}${p.hours?`<div>المواعيد: ${esc(p.hours)}</div>`:''}
 <a class="btn" href="tel:${esc(p.phone)}">اتصل الآن</a> ${p.phone2?`<a class="btn" href="tel:${esc(p.phone2)}">رقم إضافي</a>`:''} ${wa} ${go}
 ${p.r?`<span>⭐ ${esc(p.r.avg)} (${esc(p.r.n)})</span> `:''}${hasItems(p.category)?`<button onclick="showItems('${esc(p.id)}')">📋 المنيو / المعروضات</button> `:''}<button onclick="rate('${esc(p.id)}')">قيّم</button> <button onclick="report('${esc(p.id)}')">إبلاغ عن خطأ</button></article>`}

async function home(){
 const {data,error}=await cached('providers',()=>db.from('public_providers').select('*').order('name').limit(500));if(fail(error))return;
 const rs=(await cached('ratings',()=>db.from('rating_summary').select('*'))).data||[];
 list=data.map(p=>({...p,r:rs.find(x=>x.provider_id===p.id)}));
 sel='';
 m.innerHTML=`<input id="q" placeholder="🔍 ابحث بالاسم أو التخصص" oninput="filter()">`+SECTIONS.map(([t,col,l])=>`<h2>${t}</h2><div class="grid">${l.split(',').map(x=>{const [i,n]=split(x);return `<button class="tile" onclick="choose('${n}')"><i style="background:${col}">${i}</i>${n}</button>`}).join('')}</div>`).join('')+`<h2 id="rt"></h2><div id="res"></div>`;
 filter()}
function choose(n){sel=n;q.value='';filter();rt.scrollIntoView({behavior:'smooth'})}
function filter(){
 const t=q.value.trim();
 const r=list.filter(p=>(!sel||p.category===sel)&&(p.name+' '+p.category+' '+(p.specialty||'')+' '+(p.description||'')).includes(t));
 rt.innerHTML=sel?`${sel} <button onclick="choose('')">عرض الكل</button>`:'الخدمات المنشورة';
 document.getElementById('res').innerHTML=r.map(card).join('')||'<p>لا توجد خدمات منشورة هنا بعد. سجّل خدمتك من «خدمتي».</p>'}
const AZKAR=[
['أصبحنا وأصبح الملك لله، والحمد لله (وفي المساء: أمسينا وأمسى الملك لله)',1],
['اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك علي، وأبوء بذنبي، فاغفر لي، فإنه لا يغفر الذنوب إلا أنت',1],
['بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم',3],
['رضيت بالله ربا، وبالإسلام دينا، وبمحمد صلى الله عليه وسلم نبيا',3],
['لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',10],
['سبحان الله وبحمده',100]];
const DUAS=['ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار','رب اشرح لي صدري ويسر لي أمري','ربنا لا تزغ قلوبنا بعد إذ هديتنا وهب لنا من لدنك رحمة إنك أنت الوهاب','رب ارحمهما كما ربياني صغيرا','اللهم إني أسألك العفو والعافية في الدنيا والآخرة','اللهم إنك عفو تحب العفو فاعف عني'];
function azkar(){m.innerHTML='<h2>📿 الأذكار</h2><p>اضغط على العداد مع كل مرة</p>'+AZKAR.map(([t,n])=>`<article><p>${t}</p><button onclick="count(this,${n})">0 / ${n}</button></article>`).join('')}
function count(b,n){const x=Math.min(n,parseInt(b.textContent)+1);b.textContent=x+' / '+n+(x===n?' ✓':'')}
function duas(){m.innerHTML='<h2>🤲 الأدعية</h2>'+DUAS.map(t=>`<article><p>${t}</p></article>`).join('')}
function sos(){m.innerHTML='<h2>أرقام الطوارئ</h2>'+[['🚑 الإسعاف',123],['🚓 شرطة النجدة',122],['🚒 المطافي',180]].map(([n,p])=>`<article><h3>${n}</h3><a class="btn" href="tel:${p}">اتصل ${p}</a></article>`).join('')}
async function report(id){const reason=prompt('ما الخطأ في الرقم أو العنوان؟');if(!reason)return;
 const {error}=await db.from('reports').insert({provider_id:id,reason});if(!fail(error))alert('وصل البلاغ للإدارة')}

async function mine(){
 const {data:{user}}=await db.auth.getUser();
 if(!user){m.innerHTML=`<h2>دخول مقدم الخدمة</h2><input id="em" type="email" placeholder="البريد الإلكتروني"><input id="pw" type="password" placeholder="كلمة السر (8 حروف على الأقل)"><button onclick="auth('signInWithPassword')">دخول</button> <button onclick="auth('signUp')">حساب جديد</button>`;return}
 const {data,error}=await db.from('providers').select('*').eq('owner',user.id).maybeSingle();if(fail(error))return;
 const p=data||{active:true};
 const f=(k,t,req)=>`<input name="${k}" placeholder="${t}" value="${esc(p[k])}" ${req?'required':''}>`;
 const ck=(k,t,req)=>`<label><input type="checkbox" name="${k}" ${p[k]?'checked':''} ${req?'required':''}> ${t}</label><br>`;
 m.innerHTML=`<p>${data?(p.approved?'خدمتك معتمدة':'خدمتك في انتظار مراجعة الإدارة'):'سجّل خدمتك'}</p><form id="fm">
 ${f('name','الاسم أو اسم النشاط',1)}${catSelect(p.category)}${f('specialty','التخصص')}
 ${f('phone','رقم التواصل الأساسي',1)}${f('phone2','رقم إضافي (اختياري)')}${ck('whatsapp','متاح على واتساب')}
 <select name="place_type">${opts(TYPES,p.place_type)}</select>
 ${f('street','الشارع أو المنطقة')}${f('directions_text','العنوان *',1)}
 ${f('hours','مواعيد العمل')}
 ${ck('hide_address','إخفاء عنوان منزلي (تظهر المنطقة فقط)')}${ck('consent','أوافق على ظهور هذه البيانات للناس',1)}${ck('active','الخدمة ظاهرة (ألغِ العلامة لإيقافها)')}
 <button>حفظ البيانات</button></form><button onclick="db.auth.signOut().then(home)">خروج</button> <button onclick="removeMe()">حذف حسابي وبياناتي</button>`;
 needFields(fm);fm.elements.place_type.onchange=()=>needFields(fm);
 fm.onsubmit=async e=>{e.preventDefault();
  const v=Object.fromEntries(new FormData(fm));
  for(const k of ['whatsapp','hide_address','consent','active'])v[k]=k in v;v.owner=user.id;
  const bad=checkProvider(v);if(bad)return alert(bad);
  const {error}=await db.from('providers').upsert(v,{onConflict:'owner'});
  if(!fail(error)){alert('تم الحفظ');mine()}}}
async function auth(fn){const {data,error}=await db.auth[fn]({email:em.value,password:pw.value});if(fail(error))return;
 data.session?mine():alert('افتح بريدك لتأكيد الحساب ثم سجّل الدخول')}
async function removeMe(){if(!confirm('سيُحذف حسابك وبياناتك نهائياً. متأكد؟'))return;
 const {error}=await db.rpc('delete_me');if(!fail(error)){await db.auth.signOut();home()}}

async function admin(){
 const {data:ok}=await db.rpc('is_admin');
 if(!ok){m.innerHTML='<p>سجّل الدخول بحساب الإدارة من «خدمتي» أولاً.</p>';return}
 const a=await db.from('providers').select('*').order('approved'),r=await db.from('reports').select('*,providers(name)');
 if(fail(a.error||r.error))return;
 m.innerHTML='<h2>مقدمو الخدمات</h2>'+a.data.map(p=>`<article><h3>${esc(p.name)}</h3>${esc(p.phone)}، ${esc(p.street)} ${esc(p.landmark)}<br><button onclick="approve('${p.id}',${!p.approved})">${p.approved?'إلغاء النشر':'اعتماد ونشر'}</button></article>`).join('')+
 '<h2>البلاغات</h2>'+r.data.map(x=>`<article>${esc(x.providers?.name)}: ${esc(x.reason)}</article>`).join('')}
const _admin=admin;admin=async()=>{await _admin();await adminPosts();await adminFeedback()};
const _mine=mine;mine=async()=>{await _mine();const {data:{user}}=await db.auth.getUser();if(!user)return;
 const {data}=await db.from('providers').select('id').eq('owner',user.id).maybeSingle();
 if(data)m.insertAdjacentHTML('afterbegin',`<button onclick="showItems('${data.id}',true)">📋 أضف المنيو أو المعروضات</button>`)};
async function approve(id,v){const {error}=await db.from('providers').update({approved:v}).eq('id',id);if(!fail(error)){clearCache();admin()}}

const s=document.createElement('script');s.src='phase.js';s.onload=()=>home();document.body.appendChild(s);
if(SUPABASE_URL.startsWith('http')){db=supabase.createClient(SUPABASE_URL,SUPABASE_KEY)}
else m.textContent='أكمل إعداد ملف config.js أولاً (الخطوات في ملف اقرأني).';
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
