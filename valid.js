// نفس قواعد قاعدة البيانات، برسائل عربية
const digits=x=>String(x??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9]/g,'');
function checkProvider(v){
 for(const k in v)if(typeof v[k]==='string')v[k]=v[k].trim();
 v.phone=digits(v.phone);v.phone2=digits(v.phone2);
 if((v.name||'').length<2)return 'اكتب الاسم (حرفين على الأقل)';
 if(!v.category)return 'اختر القسم';
 if(!/^0\d{8,10}$/.test(v.phone))return 'رقم الهاتف لازم يبدأ بـ0 ويكون من 9 إلى 11 رقم';
 if(v.phone2&&!/^0\d{8,10}$/.test(v.phone2))return 'الرقم الإضافي غير صحيح';
 if(v.place_type!=='mobile'&&!v.directions_text)return 'اكتب العنوان';
 return ''}
function needFields(f){f.elements.directions_text.required=f.elements.place_type.value!=='mobile'}
const DBMSG={providers_facebook_check:'رابط فيسبوك لازم يبدأ بـ https://facebook.com/',providers_check:'اكتب العنوان',providers_phone_check:'رقم الهاتف غير صحيح',providers_phone2_check:'الرقم الإضافي غير صحيح',providers_name_check:'الاسم قصير',providers_consent_check:'لازم توافق على ظهور البيانات',providers_description_check:'الوصف أطول من 600 حرف'};
