const LAT=26.5476,LNG=31.771;
const KINDS={market:'🛒 للبيع',announce:'📢 إعلانات القرية',lost:'🔎 المفقودات',blood:'🩸 التبرع بالدم',pharmacy:'💊 صيدلية'};
const clearCache=()=>Object.keys(localStorage).filter(k=>k==='providers'||k==='latest'||k.startsWith('p_')).forEach(k=>localStorage.removeItem(k));
const isAdmin=async()=>(await db.rpc('is_admin')).data===true;
// نسخة محفوظة: تقلل الضغط وتشتغل لو النت ضعيف
async function cached(key,query){
 const old=JSON.parse(localStorage.getItem(key)||'null');
 if(old&&Date.now()-old.t<120000)return {data:old.d};
 const r=await query();
 if(!r.error){try{localStorage.setItem(key,JSON.stringify({t:Date.now(),d:r.data}))}catch{}return r}
 return old?{data:old.d}:r}
function postCard(p,adm){return `<article><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p>${p.price?`<b>السعر: ${esc(p.price)}</b><br>`:''}
${p.image?`<img loading="lazy" style="max-width:100%" src="${esc(p.image)}"><br>`:''}<a class="btn" href="tel:${esc(p.phone)}">اتصل ${esc(p.phone)}</a> <a class="btn" href="https://wa.me/2${esc(p.phone)}">WhatsApp</a>
${adm?`${p.approved?'':`<button onclick="okPost('${p.id}')">اعتماد</button>`} <button onclick="delPost('${p.id}')">حذف</button>`:''}</article>`}
async function board(k){
 const {data,error}=await cached('p_'+k,()=>db.from('posts').select('*').eq('kind',k).eq('approved',true).gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(100));if(fail(error))return;
 const {data:{user}}=await db.auth.getUser(),adm=user&&await isAdmin();
 const can=user&&(k!=='pharmacy'||adm);
 m.innerHTML=`<h2>${KINDS[k]}</h2>`+(can?`<form id="pf"><input name="title" placeholder="العنوان" maxlength="80" required><textarea name="body" placeholder="التفاصيل" maxlength="800"></textarea>
 <input name="phone" placeholder="رقم التواصل" inputmode="tel" required>${k==='market'?'<input name="price" placeholder="السعر"><label>صورة (اختياري)<input type="file" id="ph" accept="image/*"></label>':''}
 <label><input type="checkbox" required> أوافق على ظهور رقمي للناس</label><br><button>إرسال للمراجعة</button></form>`:k==='pharmacy'?'':'<p>للإضافة سجّل الدخول من «خدمتي».</p>')+
 (data.map(p=>postCard(p)).join('')||'<p>لا يوجد شيء منشور حالياً.</p>');
 if(can)pf.onsubmit=async e=>{e.preventDefault();
  const v=Object.fromEntries(new FormData(pf));v.kind=k;v.phone=digits(v.phone);
  if(!/^0\d{8,10}$/.test(v.phone))return alert('رقم الهاتف غير صحيح');
  const file=document.getElementById('ph')?.files[0];
  if(file){try{v.image=await upload(file,user.id)}catch(x){return fail(x)}}
  if(k==='pharmacy')v.expires_at=new Date(Date.now()+864e5).toISOString();
  const {error}=await db.from('posts').insert(v);
  if(!fail(error)){alert(adm?'تم النشر':'وصل للإدارة للمراجعة');localStorage.removeItem('p_'+k);board(k)}}}
async function upload(file,uid){
 const img=await createImageBitmap(file),r=Math.min(1,800/Math.max(img.width,img.height)),c=document.createElement('canvas');
 c.width=img.width*r;c.height=img.height*r;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 const blob=await new Promise(f=>c.toBlob(f,'image/jpeg',.7)),path=uid+'/'+Date.now()+'.jpg';
 const {error}=await db.storage.from('photos').upload(path,blob,{contentType:'image/jpeg',cacheControl:'31536000'});if(error)throw error;
 return db.storage.from('photos').getPublicUrl(path).data.publicUrl}
async function okPost(id){const {error}=await db.from('posts').update({approved:true}).eq('id',id);if(!fail(error)){clearCache();admin()}}
async function delPost(id){if(!confirm('حذف؟'))return;const {error}=await db.from('posts').delete().eq('id',id);if(!fail(error)){clearCache();admin()}}
async function adminPosts(){if(!await isAdmin())return;
 const {data,error}=await db.from('posts').select('*').order('approved').order('created_at',{ascending:false}).limit(100);if(fail(error))return;
 m.insertAdjacentHTML('beforeend','<h2>الإعلانات والمنشورات</h2>'+data.map(p=>`<small>${KINDS[p.kind]}</small>`+postCard(p,true)).join(''))}
async function prayers(){
 m.innerHTML='<h2>🕌 مواقيت الصلاة</h2><p>جارٍ التحميل…</p>';
 try{const j=await(await fetch(`https://api.aladhan.com/v1/timings?latitude=${LAT}&longitude=${LNG}&method=5&timezonestring=Africa/Cairo`)).json();
  m.innerHTML='<h2>🕌 مواقيت الصلاة اليوم</h2>'+[['Fajr','الفجر'],['Sunrise','الشروق'],['Dhuhr','الظهر'],['Asr','العصر'],['Maghrib','المغرب'],['Isha','العشاء']].map(([k,n])=>`<article><b>${n}: ${esc(j.data.timings[k])}</b></article>`).join('')+'<small>حساب الهيئة المصرية العامة للمساحة، بتوقيت 24 ساعة.</small>'}
 catch{m.innerHTML='<p>تعذر تحميل المواقيت، تأكد من النت وحاول تاني.</p>'}}
async function rate(id){const {data:{user}}=await db.auth.getUser();if(!user)return alert('سجّل الدخول من «خدمتي» لتقييم الخدمة');
 const s=Number(prompt('تقييمك من 1 إلى 5'));if(!(s>=1&&s<=5))return;
 const {error}=await db.from('ratings').upsert({provider_id:id,user_id:user.id,stars:Math.round(s)});
 if(!fail(error)){localStorage.removeItem('ratings');home()}}
function opinion(){
 m.innerHTML=`<h2>💬 رأيك يهمنا</h2><form id="ff"><select name="good" required><option value="">إيه رأيك في التطبيق؟</option><option value="true">👍 كويس</option><option value="false">👎 مش كويس</option></select>
 <textarea name="message" maxlength="600" placeholder="اكتب اقتراحك أو التعديل اللي محتاجه"></textarea><button>إرسال</button></form>`;
 ff.onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(ff));v.good=v.good==='true';
  const {error}=await db.from('feedback').insert(v);if(!fail(error)){m.innerHTML='<p>شكراً، رأيك وصل ✅</p>'}}}
async function adminFeedback(){if(!await isAdmin())return;
 const {data,error}=await db.from('feedback').select('*').order('created_at',{ascending:false}).limit(200);if(fail(error))return;
 m.insertAdjacentHTML('beforeend','<h2>آراء الناس</h2>'+(data.map(f=>`<article>${f.good?'👍':'👎'} ${esc(f.message)}</article>`).join('')||'<p>لا توجد آراء بعد.</p>'))}
const hasItems=c=>!!c&&SECTIONS.some(([t,,l])=>/^(Shops|Sports)/.test(t)&&l.includes(c)); // المحلات والرياضة
async function showItems(pid,manage){
 const {data,error}=await db.from('items').select('*').eq('provider_id',pid).order('created_at');if(fail(error))return;
 m.innerHTML='<h2>📋 المنيو / المعروضات</h2><button id="back">رجوع</button>'+
 (manage?`<form id="it"><input name="name" placeholder="اسم الصنف أو القطعة" maxlength="80" required><input name="price" placeholder="السعر"><label>صورة (اختياري)<input type="file" id="ih" accept="image/*"></label><button>إضافة</button></form>`:'')+
 (data.map(x=>`<article><h3>${esc(x.name)}</h3>${x.price?`<b>${esc(x.price)}</b><br>`:''}${x.image?`<img loading="lazy" style="max-width:100%" src="${esc(x.image)}">`:''}${manage?`<br><button data-del="${esc(x.id)}">حذف</button>`:''}</article>`).join('')||'<p>لسه ما فيش أصناف.</p>');
 back.onclick=()=>manage?mine():home();
 m.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{const {error}=await db.from('items').delete().eq('id',b.dataset.del);if(!fail(error))showItems(pid,true)});
 if(manage)it.onsubmit=async e=>{e.preventDefault();
  const v=Object.fromEntries(new FormData(it));v.provider_id=pid;
  const btn=it.querySelector('button');btn.disabled=true;
  const file=document.getElementById('ih').files[0];
  if(file){try{const {data:{user}}=await db.auth.getUser();v.image=await upload(file,user.id)}catch(x){btn.disabled=false;return fail(x)}}
  const {error}=await db.from('items').insert(v);btn.disabled=false;if(!fail(error))showItems(pid,true)}}
