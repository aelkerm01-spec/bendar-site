// الملف الشخصي (صورة ووصف) + تصنيف المنشورات + حذف المنشورات + أحدث الإعلانات
const TAGS={market:['أجهزة','أثاث','ملابس','سيارات وموتوسيكلات','مواشي ومحاصيل','أخرى'],lost:['مفقود','تم العثور عليه'],blood:['A+','A-','B+','B-','AB+','AB-','O+','O-'],announce:['تنبيه','خبر','مناسبة']};
const _card=card;card=p=>_card(p).replace('<h3>',(p.photo?`<img loading="lazy" style="max-width:100%;max-height:200px" src="${esc(p.photo)}">`:'')+(p.description?`<p>${esc(p.description)}</p>`:'')+'<h3>');
const _postCard=postCard;postCard=(p,a)=>_postCard(p,a).replace('<p>',`<small>${[p.tag,p.place,p.event_date].filter(Boolean).map(esc).join('، ')}</small><p>`);
const _mine2=mine;mine=async()=>{await _mine2();const {data:{user}}=await db.auth.getUser();const f=document.getElementById('fm');if(!user)return;
 const {data:p}=await db.from('providers').select('description,photo').eq('owner',user.id).maybeSingle();
 if(f){f.insertAdjacentHTML('afterbegin',`<textarea name="description" maxlength="600" placeholder="وصف الخدمة">${esc(p?.description)}</textarea><input type="hidden" name="photo" value="${esc(p?.photo)}"><label>صورتك أو صورة المكان<input type="file" id="pp" accept="image/*"></label>`);
  pp.onchange=async()=>{const b=f.querySelector('button:not([type])');b.disabled=true;try{f.elements.photo.value=await upload(pp.files[0],user.id);alert('الصورة اترفعت، دوس حفظ البيانات')}catch(x){fail(x)}b.disabled=false}}
 const {data,error}=await db.from('posts').select('id,title,approved').eq('owner',user.id);if(error||!data.length)return;
 m.insertAdjacentHTML('beforeend','<h2>منشوراتي</h2>'+data.map(x=>`<article>${esc(x.title)} (${x.approved?'منشور':'قيد المراجعة'}) <button data-mine="${esc(x.id)}">حذف</button></article>`).join(''));
 m.querySelectorAll('[data-mine]').forEach(b=>b.onclick=async()=>{if(!confirm('حذف؟'))return;const {error}=await db.from('posts').delete().eq('id',b.dataset.mine);if(!fail(error)){localStorage.clear&&Object.keys(TAGS).concat('pharmacy').forEach(k=>localStorage.removeItem('p_'+k));mine()}})};
const _board=board;board=async k=>{await _board(k);if(!TAGS[k])return;
 const opts=TAGS[k].map(t=>`<option>${t}</option>`).join('');
 const f=document.getElementById('pf');
 if(f)f.insertAdjacentHTML('afterbegin',`<select name="tag" required><option value="">${k==='blood'?'فصيلة الدم':'التصنيف'}</option>${opts}</select>`+(k==='lost'?'<input name="place" placeholder="المكان" maxlength="100"><input type="date" name="event_date" required><label>صورة<input type="file" id="ph" accept="image/*"></label>':''));
 m.querySelector('h2').insertAdjacentHTML('afterend',`<select id="tf"><option value="">كل التصنيفات</option>${opts}</select>`);
 tf.onchange=()=>m.querySelectorAll('article').forEach(a=>a.hidden=!!tf.value&&!a.querySelector('small')?.textContent.split('، ').includes(tf.value))};
const _home=home;home=async()=>{await _home();
 const {data}=await cached('latest',()=>db.from('posts').select('*').eq('approved',true).in('kind',['announce','market']).gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(3));
 if(data?.length&&document.getElementById('q'))q.insertAdjacentHTML('afterend','<h2>📢 أحدث الإعلانات والأخبار</h2>'+data.map(p=>postCard(p)).join(''))};
const favs=()=>{try{return JSON.parse(localStorage.getItem('favs'))||[]}catch{return []}};
card=p=>{const id=esc(p.id),addr=[p.street,p.building,p.landmark,p.directions_text].filter(Boolean).join('، ');
 return `<article class="pc"><div class="top">${p.photo?`<img loading="lazy" src="${esc(p.photo)}" alt="">`:'<span class="ph">👤</span>'}<div><h3>${esc(p.name)}</h3><small>${esc([p.category,p.specialty].filter(Boolean).join(' – '))}</small>${p.r?`<br><small>⭐ ${esc(p.r.avg)} (${esc(p.r.n)})</small>`:''}</div></div>
 ${p.description?`<p>${esc(p.description)}</p>`:''}${addr?`<div>📍 ${esc(addr)}</div>`:''}<div>📞 ${esc(p.phone)}</div>${p.hours?`<div>🕒 ${esc(p.hours)}</div>`:''}
 <div class="acts"><a class="btn" href="tel:${esc(p.phone)}">📞 اتصال</a>${p.whatsapp?`<a class="btn" href="https://wa.me/2${esc(p.phone)}">💬 واتساب</a>`:''}${p.phone2?`<a class="btn lite" href="tel:${esc(p.phone2)}">رقم إضافي</a>`:''}
 ${addr?`<a class="btn lite" target="_blank" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr+' بندار الكرمانية')}">🧭 الاتجاهات</a>`:''}${p.facebook?`<a class="btn lite" target="_blank" rel="noopener" href="${esc(p.facebook)}">فيسبوك</a>`:''}
 ${hasItems(p.category)?`<button class="lite" onclick="showItems('${id}')">📋 المنيو / المعروضات</button>`:''}<button class="lite" onclick="fav('${id}',this)">${favs().includes(p.id)?'❤️':'🤍'} المفضلة</button><button class="lite" onclick="share('${id}')">🔗 مشاركة</button><button class="lite" onclick="rate('${id}')">⭐ قيّم</button><button class="lite" onclick="report('${id}')">🚩 إبلاغ عن خطأ</button></div>
 ${p.updated_at?`<small>آخر تحديث: ${new Date(p.updated_at).toLocaleDateString('ar-EG')}</small>`:''}</article>`};
function fav(id,b){const f=favs(),on=!f.includes(id);try{localStorage.setItem('favs',JSON.stringify(on?[...f,id]:f.filter(x=>x!==id)))}catch{}b.textContent=(on?'❤️':'🤍')+' المفضلة'}
async function share(id){const p=list.find(x=>x.id===id);if(!p)return;const text=p.name+' – '+p.phone+'\n'+location.origin;
 try{navigator.share?await navigator.share({text}):(await navigator.clipboard.writeText(text),alert('اتنسخ، ابعته لأي حد'))}catch{}}
async function favorites(){await home();const l=list.filter(p=>favs().includes(p.id));m.innerHTML='<h2>❤️ المفضلة</h2>'+(l.map(card).join('')||'<p>لسه ما ضفتش حاجة للمفضلة.</p>')}
const _home3=home;home=async()=>{await _home3();document.getElementById('q')?.insertAdjacentHTML('beforebegin','<button class="big" onclick="mine()">➕ أضف مهنتك</button>')};
const _mine3=mine;mine=async()=>{await _mine3();const f=document.getElementById('fm');
 if(!f){document.getElementById('em')&&m.insertAdjacentHTML('afterbegin','<p><b>➕ أضف مهنتك في خطوتين:</b> اعمل حساب (أو ادخل)، واكتب اسمك ورقمك وعنوانك.</p>');return}
 const {data:{user}}=await db.auth.getUser(),{data:p}=await db.from('providers').select('facebook').eq('owner',user.id).maybeSingle();
 const d=document.createElement('details');d.innerHTML=`<summary>تفاصيل إضافية (اختياري): صورة ووصف ومواعيد</summary><input name="facebook" placeholder="رابط صفحة فيسبوك (https://facebook.com/...)" value="${esc(p?.facebook)}">`;
 for(const n of ['description','specialty','phone2','hours','street','hide_address']){const e=f.elements[n];if(e)d.append(e.type==='checkbox'?e.closest('label'):e)}
 const pp=document.getElementById('pp');if(pp)d.append(pp.closest('label'));
 f.querySelector('button:not([type])').before(d)};
// عدّاد الزيارات: مرة لكل جهاز في اليوم
(()=>{const d=new Date().toDateString();try{if(localStorage.getItem('visit')!==d){localStorage.setItem('visit',d);db.rpc('hit').then(()=>{})}}catch{}})();
const _admin4=admin;admin=async()=>{await _admin4();if(!await isAdmin())return;const {data:s,error}=await db.rpc('stats');if(fail(error))return;
 const box=(t,n)=>`<div class="tile stat"><b>${+n||0}</b><br>${t}</div>`;
 m.insertAdjacentHTML('afterbegin',`<h2>📊 الإحصائيات</h2><div class="grid">${box('زيارات النهارده',s.today)}${box('كل الزيارات',s.total)}${box('الحسابات',s.users)}${box('كل الخدمات',s.providers)}${box('المنشورة',s.published)}${box('الأقسام المستخدمة',s.categories)}${box('البلاغات',s.reports)}</div>
 <article>${Object.entries(s.by_category||{}).map(([k,v])=>`${esc(k)}: ${+v}`).join('<br>')||'لا توجد خدمات بعد'}</article>
 <h3>البلاغات على مقدمي الخدمة</h3><article>${(s.by_provider||[]).map(x=>`${esc(x.name)} (${esc(x.phone)}): ${+x.c}`).join('<br>')||'لا توجد بلاغات'}</article>`)};
// العروض
async function offers(){await home();const {data,error}=await db.from('items').select('*').eq('offer',true).order('created_at',{ascending:false}).limit(100);if(fail(error))return;
 const today=new Date().toISOString().slice(0,10);
 m.innerHTML='<h2>🔥 العروض</h2>'+(data.filter(x=>!x.ends||x.ends>=today).map(x=>{const p=list.find(p=>p.id===x.provider_id);return p?`<article><h3>🔥 ${esc(x.name)}</h3><b>${esc(x.price)}</b>${x.ends?`<br><small>لحد ${esc(x.ends)}</small>`:''}${x.image?`<br><img loading="lazy" style="max-width:100%" src="${esc(x.image)}">`:''}<p>${esc(p.name)}</p><a class="btn" href="tel:${esc(p.phone)}">📞 اتصال</a>${p.whatsapp?` <a class="btn" href="https://wa.me/2${esc(p.phone)}">💬 واتساب</a>`:''}</article>`:''}).join('')||'<p>مفيش عروض دلوقتي.</p>')}
const _items=showItems;showItems=async(pid,manage)=>{await _items(pid,manage);const f=document.getElementById('it');if(!f)return;
 f.querySelector('button').insertAdjacentHTML('beforebegin','<label><input type="checkbox" id="of"> ده عرض 🔥</label><br><label>العرض لحد تاريخ (اختياري)<input type="date" name="ends"></label>');
 const send=f.onsubmit;f.onsubmit=e=>{const from=db.from.bind(db),on=of.checked;db.from=t=>{const q=from(t);if(t!=='items')return q;db.from=from;return {insert:v=>q.insert({...v,offer:on,ends:v.ends||null})}};return send(e)}};
const _mine4=mine;mine=async()=>{await _mine4();const w=document.getElementById('fm')?.elements.whatsapp;if(w&&!document.getElementById('fm').elements.name.value)w.checked=true};
