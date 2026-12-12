/* ZingoVingo — zv-ui-fix.js v1
   ۱) تاریخ/ساعت شمسی idempotent + تقویم مستقل
   ۲) استان/شهر کشویی وابسته در هر فرم
   ۳) پاک‌سازی نمایش تاریخ‌های خراب
*/
(function(){
'use strict';
if(window.__zvUI)return;window.__zvUI=true;

/* ═════ ۱) تبدیل‌های پایه ═════ */
var FD='۰۱۲۳۴۵۶۷۸۹';
function fa(v){return String(v==null?'':v).replace(/\d/g,function(d){return FD[+d];});}
function en(v){return String(v==null?'':v)
  .replace(/[۰-۹]/g,function(d){return String(FD.indexOf(d));})
  .replace(/[٠-٩]/g,function(d){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d));});}
function pad(n){return String(n).padStart(2,'0');}
function g2j(gy,gm,gd){
  var lp=(gy%4===0&&gy%100!==0)||gy%400===0;
  var M=[0,31,lp?29:28,31,30,31,30,31,31,30,31,30,31],y2=gm>2?gy+1:gy;
  var d=355666+365*gy+Math.floor((y2+3)/4)-Math.floor((y2+99)/100)+Math.floor((y2+399)/400)+gd;
  for(var i=1;i<gm;i++)d+=M[i];
  var jy=-1595+33*Math.floor(d/12053);d%=12053;jy+=4*Math.floor(d/1461);d%=1461;
  if(d>365){jy+=Math.floor((d-1)/365);d=(d-1)%365;}
  var jm,jd;
  if(d<186){jm=1+Math.floor(d/31);jd=1+d%31;}else{jm=7+Math.floor((d-186)/30);jd=1+(d-186)%30;}
  return [jy,jm,jd];
}
function j2g(jy,jm,jd){
  jy+=1595;
  var d=-355668+365*jy+Math.floor(jy/33)*8+Math.floor(((jy%33)+3)/4)+jd+(jm<7?(jm-1)*31:(jm-7)*30+186);
  var gy=400*Math.floor(d/146097);d%=146097;
  if(d>36524){gy+=100*Math.floor(--d/36524);d%=36524;if(d>=365)d++;}
  gy+=4*Math.floor(d/1461);d%=1461;
  if(d>365){gy+=Math.floor((d-1)/365);d=(d-1)%365;}
  var gd=d+1,lp=(gy%4===0&&gy%100!==0)||gy%400===0;
  var M=[0,31,lp?29:28,31,30,31,30,31,31,30,31,30,31],gm=1;
  while(gm<=12&&gd>M[gm]){gd-=M[gm];gm++;}
  return [gy,gm,gd];
}
function jLeap(y){var g=j2g(y,12,30),j=g2j(g[0],g[1],g[2]);return j[0]===y&&j[1]===12&&j[2]===30;}
function jDays(y,m){return m<=6?31:(m<=11?30:(jLeap(y)?30:29));}
var JM=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];

/* کلید میلادی yyyy-MM-dd از هر ورودی — بدون تبدیل دوباره */
function keyOf(v){
  if(v==null||v==='')return '';
  if(v instanceof Date&&!isNaN(v.getTime()))return v.getFullYear()+'-'+pad(v.getMonth()+1)+'-'+pad(v.getDate());
  var s=en(v).trim(),m;
  m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
  if(m){
    var y=+m[1],mo=+m[2],d=+m[3];
    if(y>=1300&&y<=1500&&mo>=1&&mo<=12&&d>=1&&d<=31){var g=j2g(y,mo,d);return g[0]+'-'+pad(g[1])+'-'+pad(g[2]);}
    if(y>=1900&&y<=2200&&mo>=1&&mo<=12&&d>=1&&d<=31)return y+'-'+pad(mo)+'-'+pad(d);
    return '';
  }
  m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/);
  if(m){
    var a=+m[1],b=+m[2],yy=+m[3],mm,dd;
    if(a>12&&b<=12){dd=a;mm=b;}else if(b>12&&a<=12){mm=a;dd=b;}else{mm=a;dd=b;}
    if(yy>=1900&&yy<=2200&&mm>=1&&mm<=12&&dd>=1&&dd<=31)return yy+'-'+pad(mm)+'-'+pad(dd);
    return '';
  }
  var dt=new Date(s);
  if(isNaN(dt.getTime()))return '';
  var fy=dt.getFullYear();
  if(fy<1900||fy>2200)return '';
  return fy+'-'+pad(dt.getMonth()+1)+'-'+pad(dt.getDate());
}
/* نمایش شمسی — اگر ورودی خودش شمسی است، دست‌نخورده برمی‌گردد */
function jDisp(v){
  if(v==null||v==='')return '—';
  var s=en(v).trim();
  var m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/);
  if(m&&+m[1]>=1300&&+m[1]<=1500)return fa(+m[1]+'/'+pad(+m[2])+'/'+pad(+m[3]));
  var k=keyOf(v);if(!k)return String(v);
  var p=k.split('-'),j=g2j(+p[0],+p[1],+p[2]);
  if(j[0]<1300||j[0]>1500)return String(v);
  return fa(j[0]+'/'+pad(j[1])+'/'+pad(j[2]));
}
/* مقدار قابل ویرایش برای فیلد — همیشه شمسی معتبر */
function jInput(v){
  if(v==null||v==='')return '';
  var s=en(v).trim();
  var m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/);
  if(m&&+m[1]>=1300&&+m[1]<=1500){
    var y=+m[1],mo=+m[2],d=+m[3];
    if(mo<1||mo>12||d<1||d>jDays(y,mo))return '';
    return y+'/'+pad(mo)+'/'+pad(d);
  }
  var k=keyOf(v);if(!k)return '';
  var p=k.split('-'),j=g2j(+p[0],+p[1],+p[2]);
  if(j[0]<1300||j[0]>1500)return '';
  return j[0]+'/'+pad(j[1])+'/'+pad(j[2]);
}
function parseJ(s){
  var m=en(s).trim().replace(/[.\-]/g,'/').match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  if(!m)return null;
  var y=+m[1],mo=+m[2],d=+m[3];
  if(y<1300||y>1500||mo<1||mo>12||d<1||d>jDays(y,mo))return null;
  return [y,mo,d];
}
function jStore(s){var p=parseJ(s);if(!p)return '';var g=j2g(p[0],p[1],p[2]);return g[0]+'-'+pad(g[1])+'-'+pad(g[2]);}
function timeOf(v){
  if(v==null||v==='')return '';
  if(v instanceof Date&&!isNaN(v.getTime()))return pad(v.getHours())+':'+pad(v.getMinutes());
  var t=en(v).trim(),m=t.match(/(\d{1,2}):(\d{2})/);if(!m)return '';
  var h=+m[1];
  if(/pm/i.test(t)&&h<12)h+=12;
  if(/am/i.test(t)&&h===12)h=0;
  if(h>23)h=23;
  return pad(h)+':'+m[2];
}
function jDT(v){
  if(v==null||v==='')return '—';
  var s=en(v).trim();
  var m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/);
  if(m&&+m[1]>=1300&&+m[1]<=1500)return fa(+m[1]+'/'+pad(+m[2])+'/'+pad(+m[3]));
  var k=keyOf(v),t=timeOf(v);
  if(!k)return String(v);
  var p=k.split('-'),j=g2j(+p[0],+p[1],+p[2]);
  if(j[0]<1300||j[0]>1500)return String(v);
  return fa(j[0]+'/'+pad(j[1])+'/'+pad(j[2]))+(t?' · '+fa(t):'');
}
window.zvKeyOf=keyOf;window.zvJDisp=jDisp;window.zvJInput=jInput;window.zvParseJ=parseJ;window.zvJStore=jStore;window.zvTimeOf=timeOf;
window.keyOf=keyOf;window.jDisp=jDisp;window.jInput=jInput;window.parseJ=parseJ;window.jStore=jStore;window.timeOf=timeOf;window.jDT=jDT;
window.g2j=g2j;window.j2g=j2g;window.jDays=jDays;

/* ═════ ۲) تقویم شمسی مستقل ═════ */
var CAL={inp:null,y:0,m:0};
function calEl(){
  var p=document.getElementById('zvCal');
  if(p)return p;
  p=document.createElement('div');p.id='zvCal';
  var st=document.createElement('style');
  st.textContent='#zvCal{display:none;position:fixed;z-index:9999;width:min(320px,calc(100vw - 24px));'+
  'background:#0D1730;border:1px solid #25355C;border-radius:14px;padding:11px;box-shadow:0 22px 60px rgba(0,0,0,.6);font-family:Vazirmatn,Tahoma,sans-serif;color:#E9EEFC}'+
  '#zvCal.open{display:block}'+
  '#zvCal .h{display:flex;align-items:center;gap:4px;margin-bottom:9px;font-weight:800;font-size:13px}'+
  '#zvCal .h button{background:#17284E;border:0;border-radius:8px;padding:5px 9px;cursor:pointer;color:#E9EEFC;font:inherit;font-size:14px}'+
  '#zvCal .h button:hover{background:#FF6B1A;color:#221503}'+
  '#zvCal .h .t{flex:1;text-align:center}'+
  '#zvCal .g{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}'+
  '#zvCal .g button{border:0;border-radius:7px;padding:7px 0;background:#111E3C;cursor:pointer;color:#E9EEFC;font:inherit;font-size:12px}'+
  '#zvCal .g button:hover{background:rgba(255,107,26,.25)}'+
  '#zvCal .g .dl{background:transparent;color:#93A0C2;font-weight:700;cursor:default}'+
  '#zvCal .g .today{outline:2px solid #FF6B1A;outline-offset:-2px}'+
  '#zvCal .g .on{background:linear-gradient(135deg,#FF6B1A,#FFB25E);color:#221503;font-weight:800}'+
  '#zvCal .f{display:flex;gap:6px;margin-top:9px}'+
  '#zvCal .f button{flex:1;border:0;border-radius:8px;padding:7px;background:#17284E;color:#E9EEFC;cursor:pointer;font:inherit;font-size:11.5px;font-weight:800}'+
  '#zvCal .f button:hover{background:#0FA3A3;color:#04211C}'+
  '.zvDateWrap{position:relative;width:100%}'+
  '.zvDateWrap input{padding-left:44px!important;direction:ltr;text-align:right}'+
  '.zvDateBtn{position:absolute;left:6px;top:50%;transform:translateY(-50%);border:0;border-radius:8px;'+
  'background:rgba(255,107,26,.16);color:#FFB25E;padding:6px 8px;cursor:pointer;display:grid;place-items:center;z-index:2}'+
  '.zvDateBtn:hover{background:#FF6B1A;color:#221503}';
  document.head.appendChild(st);
  document.body.appendChild(p);
  p.addEventListener('click',function(e){
    e.stopPropagation();
    var nav=e.target.closest('[data-cn]');
    if(nav){
      e.preventDefault();var k=nav.getAttribute('data-cn');
      if(k==='py')CAL.y--;else if(k==='ny')CAL.y++;
      else if(k==='pm'){CAL.m--;if(CAL.m<1){CAL.m=12;CAL.y--;}}
      else if(k==='nm'){CAL.m++;if(CAL.m>12){CAL.m=1;CAL.y++;}}
      else if(k==='today'){var n=new Date(),j=g2j(n.getFullYear(),n.getMonth()+1,n.getDate());CAL.y=j[0];CAL.m=j[1];calPick(j[2]);return;}
      else if(k==='clear'){if(CAL.inp){CAL.inp.value='';fire(CAL.inp);}calClose();return;}
      calRender();return;
    }
    var d=e.target.closest('[data-cd]');
    if(d){e.preventDefault();calPick(+d.getAttribute('data-cd'));}
  });
  return p;
}
function fire(el){
  el.dispatchEvent(new Event('input',{bubbles:true}));
  el.dispatchEvent(new Event('change',{bubbles:true}));
}
function calPick(day){
  if(!CAL.inp)return;
  CAL.inp.value=CAL.y+'/'+pad(CAL.m)+'/'+pad(day);
  fire(CAL.inp);calClose();
}
function calRender(){
  var p=calEl();
  var n=new Date(),t=g2j(n.getFullYear(),n.getMonth()+1,n.getDate());
  var mx=jDays(CAL.y,CAL.m),f=j2g(CAL.y,CAL.m,1);
  var off=(new Date(f[0],f[1]-1,f[2]).getDay()+1)%7;
  var sel=CAL.inp?parseJ(CAL.inp.value):null;
  var h='<div class="h"><button type="button" data-cn="py">«</button><button type="button" data-cn="pm">‹</button>'+
  '<span class="t">'+JM[CAL.m-1]+' '+fa(CAL.y)+'</span>'+
  '<button type="button" data-cn="nm">›</button><button type="button" data-cn="ny">»</button></div><div class="g">';
  ['ش','ی','د','س','چ','پ','ج'].forEach(function(x){h+='<button type="button" class="dl" disabled>'+x+'</button>';});
  for(var i=0;i<off;i++)h+='<span></span>';
  for(var d=1;d<=mx;d++){
    var isT=t[0]===CAL.y&&t[1]===CAL.m&&t[2]===d;
    var isS=sel&&sel[0]===CAL.y&&sel[1]===CAL.m&&sel[2]===d;
    h+='<button type="button" data-cd="'+d+'" class="'+(isT?'today ':'')+(isS?'on':'')+'">'+fa(d)+'</button>';
  }
  h+='</div><div class="f"><button type="button" data-cn="today">امروز</button><button type="button" data-cn="clear">پاک کردن</button></div>';
  p.innerHTML=h;
}
function calOpen(inp){
  CAL.inp=inp;
  var cur=parseJ(inp.value);
  var n=new Date(),j=g2j(n.getFullYear(),n.getMonth()+1,n.getDate());
  CAL.y=cur?cur[0]:j[0];CAL.m=cur?cur[1]:j[1];
  calRender();
  var p=calEl();p.classList.add('open');
  var r=inp.getBoundingClientRect(),ph=p.offsetHeight||340;
  p.style.left=Math.min(Math.max(8,r.left),window.innerWidth-330)+'px';
  var top=r.bottom+6;if(top+ph>window.innerHeight-8)top=Math.max(8,r.top-ph-6);
  p.style.top=top+'px';
}
function calClose(){var p=document.getElementById('zvCal');if(p)p.classList.remove('open');CAL.inp=null;}
window.zvCalClose=calClose;

var DATE_NAMES=/^(requestDate|execDate|start|startDate|from|to|date|fromDate|toDate|تاریخ|تاریخ اجرا|تاریخ شروع)$/i;
function isDateField(el){
  if(!el||el.tagName!=='INPUT')return false;
  if(el.hasAttribute('data-jd')||el.hasAttribute('data-zvdate'))return true;
  if(el.type==='date')return true;
  var n=el.name||el.id||'';
  if(DATE_NAMES.test(n))return true;
  var ph=el.getAttribute('placeholder')||'';
  if(/^۱[34]\d\d|^\d{4}\/\d{2}\/\d{2}$/.test(ph))return true;
  var lab=el.closest('.field,.frow');
  if(lab){var l=lab.querySelector('label');if(l&&/تاریخ/.test(l.textContent||''))return true;}
  return false;
}
function upgradeDates(root){
  var list=(root||document).querySelectorAll('input');
  Array.prototype.forEach.call(list,function(el){
    if(el._zvDate||!isDateField(el))return;
    el._zvDate=true;
    el.type='text';el.setAttribute('data-zvdate','1');
    el.removeAttribute('data-jd');
    el.autocomplete='off';el.inputMode='numeric';
    if(!el.placeholder)el.placeholder='۱۴۰۵/۰۹/۲۰';
    var fixed=jInput(el.value);
    if(fixed)el.value=fixed;else if(el.value&&!parseJ(el.value))el.value='';
    var w=document.createElement('div');w.className='zvDateWrap';
    el.parentNode.insertBefore(w,el);w.appendChild(el);
    var b=document.createElement('button');b.type='button';b.className='zvDateBtn';
    b.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2.5"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';
    b.title='انتخاب تاریخ';
    w.appendChild(b);
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();calOpen(el);});
    el.addEventListener('focus',function(){if(!parseJ(el.value))calOpen(el);});
    el.addEventListener('input',function(){
      var v=en(el.value).replace(/\D/g,'').slice(0,8);
      if(v.length>4)v=v.slice(0,4)+'/'+v.slice(4);
      if(v.length>7)v=v.slice(0,7)+'/'+v.slice(7);
      el.value=v;
    });
    el.addEventListener('blur',function(){
      if(!el.value)return;
      var f=jInput(el.value);
      el.value=f||'';
    });
  });
}

/* ═════ ۳) استان و شهر کشویی ═════ */
var IRAN={
'آذربایجان شرقی':['تبریز','مراغه','مرند','اهر','میانه','بناب','سراب','هریس','جلفا','شبستر','اسکو','آذرشهر','ملکان','بستان‌آباد','قره‌آغاج','ورزقان','خداآفرین','هوراند','چاراویماق'],
'آذربایجان غربی':['ارومیه','خوی','میاندوآب','بوکان','مهاباد','سلماس','پیرانشهر','نقده','شاهین‌دژ','تکاب','سردشت','اشنویه','چالدران','ماکو','شوط','پلدشت','چایپاره','باروق','چهاربرج'],
'اردبیل':['اردبیل','مشگین‌شهر','پارس‌آباد','خلخال','بیله‌سوار','نمین','نیر','کوثر','گرمی','اصلاندوز','سرعین'],
'اصفهان':['اصفهان','کاشان','خمینی‌شهر','نجف‌آباد','شاهین‌شهر','فلاورجان','مبارکه','لنجان','زرین‌شهر','گلپایگان','خوانسار','سمیرم','نایین','اردستان','تیران','چادگان','فریدن','بوئین میاندشت','دهاقان','برخوار','کوهپایه','هرند','ورزنه','حبیب‌آباد','کمشچه'],
'البرز':['کرج','فردیس','نظرآباد','ساوجبلاغ','اشتهارد','طالقان','چهارباغ','ماهدشت','محمدشهر','مشکین‌دشت','گرمدره','هشتگرد'],
'ایلام':['ایلام','دهلران','آبدانان','دره‌شهر','چرداول','مهران','بدره','سیروان','ملکشاهی','هلیلان'],
'بوشهر':['بوشهر','برازجان','گناوه','کنگان','جم','دشتی','دشتستان','دیر','دیلم','تنگستان','عسلویه','ریز','خارک','بندر دیّر'],
'تهران':['تهران','اسلامشهر','شهریار','قدس','ملارد','رباط‌کریم','ورامین','پیشوا','قرچک','پاکدشت','بهارستان','پردیس','بومهن','دماوند','رودهن','فیروزکوه','شمیرانات','تجریش','لواسان','فشم','چهاردانگه','نسیم‌شهر','اندیشه','باقرشهر','کهریزک','حسن‌آباد','شریف‌آباد','جوادآباد','ارجمند'],
'چهارمحال و بختیاری':['شهرکرد','بروجن','فارسان','لردگان','اردل','کوهرنگ','کیار','بن','سامان','فلارد','خانمیرزا','بلداجی'],
'خراسان جنوبی':['بیرجند','قائن','طبس','فردوس','نهبندان','سربیشه','درمیان','بشرویه','خوسف','زیرکوه','سرایان'],
'خراسان رضوی':['مشهد','نیشابور','سبزوار','تربت حیدریه','کاشمر','قوچان','تربت جام','تایباد','خواف','چناران','سرخس','فریمان','گناباد','درگز','بردسکن','رشتخوار','مه ولات','باخرز','جغتای','جوین','خلیل‌آباد','کلات','زاوه','داورزن','ششتمد','کوهسرخ','صالح‌آباد','فیروزه','طرقبه','شاندیز'],
'خراسان شمالی':['بجنورد','اسفراین','شیروان','آشخانه','فاروج','جاجرم','گرمه','راز و جرگلان','بام و صفی‌آباد','مانه و سملقان'],
'خوزستان':['اهواز','دزفول','آبادان','خرمشهر','ماهشهر','بهبهان','شوشتر','مسجدسلیمان','اندیمشک','شادگان','سوسنگرد','ایذه','باغ‌ملک','رامهرمز','امیدیه','شوش','هویزه','هندیجان','رامشیر','شادگان','بندر امام','لالی','گتوند','کارون','حمیدیه','باوی','دشت آزادگان','اندیکا','هفتکل','مسجدسلیمان'],
'زنجان':['زنجان','ابهر','خرمدره','قیدار','سلطانیه','طارم','ماهنشان','ایجرود','سجاس','زرین‌آباد','دندی'],
'سمنان':['سمنان','شاهرود','دامغان','گرمسار','مهدی‌شهر','سرخه','آرادان','میامی','بسطام','بیارجمند','دیباج'],
'سیستان و بلوچستان':['زاهدان','چابهار','ایرانشهر','زابل','سراوان','خاش','کنارک','نیک‌شهر','سرباز','دلگان','راسک','مهرستان','سیب و سوران','قصرقند','فنوج','نیمروز','هامون','هیرمند','زهک','میرجاوه','بمپور','دشتیاری','تفتان','گلشن','لاشار'],
'فارس':['شیراز','مرودشت','جهرم','فسا','کازرون','لار','داراب','آباده','نی‌ریز','اقلید','لامرد','استهبان','سپیدان','قیر و کارزین','ممسنی','خرم‌بید','پاسارگاد','زرین‌دشت','بوانات','سروستان','کوار','خرامه','رستم','گراش','خنج','مهر','بختگان','ارسنجان','سعادت‌شهر','صفاشهر','اردکان','بیضا','زرقان','سوریان','اشکنان','اهل'],
'قزوین':['قزوین','البرز','آبیک','بوئین‌زهرا','تاکستان','اقبالیه','محمدیه','اسفرورین','شال','دانسفهان','محمودآباد نمونه','بیدستان'],
'قم':['قم','جعفرآباد','کهک','قنوات','دستجرد','سلفچگان'],
'کردستان':['سنندج','سقز','مریوان','بانه','قروه','بیجار','کامیاران','دیواندره','دهگلان','سروآباد','سریش‌آباد'],
'کرمان':['کرمان','رفسنجان','جیرفت','سیرجان','زرند','بم','کهنوج','عنبرآباد','بردسیر','راور','بافت','رابر','منوجان','قلعه‌گنج','رودبار جنوب','فهرج','نرماشیر','ریگان','ارزوییه','انار','کوهبنان','شهربابک','فاریاب','گنبکی'],
'کرمانشاه':['کرمانشاه','اسلام‌آباد غرب','هرسین','کنگاور','سنقر','صحنه','جوانرود','پاوه','سرپل ذهاب','قصر شیرین','گیلانغرب','روانسر','ثلاث باباجانی','دالاهو','ریجاب'],
'کهگیلویه و بویراحمد':['یاسوج','دوگنبدان','دهدشت','سی‌سخت','لیکک','چرام','باشت','لنده','مارگون','دیشموک'],
'گلستان':['گرگان','گنبد کاووس','علی‌آباد کتول','آق‌قلا','بندر ترکمن','کردکوی','مینودشت','کلاله','گمیشان','آزادشهر','رامیان','مراوه‌تپه','گالیکش','خان‌ببین','دلند','سیمین‌شهر','نوکنده'],
'گیلان':['رشت','انزلی','لاهیجان','لنگرود','رودسر','تالش','آستارا','صومعه‌سرا','فومن','ماسال','سیاهکل','آستانه اشرفیه','رودبار','املش','رضوانشهر','شفت','کوچصفهان','خشکبیجار','سنگر','بازار جمعه','پره سر','چابکسر','کلاچای','واجارگاه','اطاقور','رحیم‌آباد','لوشان','منجیل','جیرنده','بره‌سر','توتکابن','اسالم','احمدسرگوراب','مرجغل','ماکلوان'],
'لرستان':['خرم‌آباد','بروجرد','دورود','الیگودرز','کوهدشت','نورآباد','الشتر','ازنا','پلدختر','چگنی','رومشکان','معمولان','دلفان','سپیددشت','فیروزآباد','درب گنبد'],
'مازندران':['ساری','بابل','آمل','قائم‌شهر','بابلسر','بهشهر','چالوس','نوشهر','تنکابن','رامسر','جویبار','محمودآباد','فریدون‌کنار','نور','نکا','گلوگاه','سوادکوه','سیمرغ','میان‌دورود','عباس‌آباد','کلاردشت','سلمان‌شهر','امیرکلا','خلیل‌شهر','رینه','پل سفید','زیرآب','کیاسر','سورک','ایزدشهر','رویان','کوهی‌خیل','بلده','مرزن‌آباد','چمستان','خرم‌آباد','بهنمیر','گلوگاه'],
'مرکزی':['اراک','ساوه','خمین','محلات','دلیجان','تفرش','آشتیان','شازند','خنداب','کمیجان','فراهان','زرندیه','مهاجران','جاورسیان','داوودآباد','کارچان','نوبران','غرق‌آباد','ساروق','توره'],
'هرمزگان':['بندرعباس','میناب','قشم','کیش','بندر لنگه','حاجی‌آباد','رودان','بستک','جاسک','سیریک','بشاگرد','خمیر','پارسیان','کوهستک','سندرک','درگهان','هرمز','لارک','ابوموسی','فین','تازیان','قلعه قاضی'],
'همدان':['همدان','ملایر','نهاوند','تویسرکان','اسدآباد','بهار','کبودرآهنگ','رزن','فامنین','قروه درجزین','دمق','جورقان','گل‌تپه','سامن','شراء','پیشخور'],
'یزد':['یزد','میبد','اردکان','بافق','تفت','مهریز','ابرکوه','اشکذر','خاتم','مروست','بهاباد','نیر','هرات','شاهدیه','حمیدیا','زارچ','عقدا','اردکان','دهشیر','احمدآباد']
};
var PROV=Object.keys(IRAN).sort(function(a,b){return a.localeCompare(b,'fa');});
window.ZV_IRAN=IRAN;
function normFa(s){return String(s||'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/\s+/g,' ').trim();}
function findProv(name){
  var n=normFa(name);if(!n)return '';
  for(var i=0;i<PROV.length;i++){
    var p=PROV[i];
    if(normFa(p)===n)return p;
    if(normFa(p).indexOf(n)>=0||n.indexOf(normFa(p))>=0)return p;
  }
  return '';
}
function mkSelect(cls,name,val,opts,ph){
  var s=document.createElement('select');
  s.className=cls||'inp';
  if(name)s.name=name;
  s.setAttribute('data-zvsel','1');
  var h='<option value="">'+ph+'</option>';
  opts.forEach(function(o){h+='<option value="'+o.replace(/"/g,'&quot;')+'"'+(o===val?' selected':'')+'>'+o+'</option>';});
  s.innerHTML=h;
  return s;
}
function labelOf(el){
  var w=el.closest('.field,.frow');
  if(w){var l=w.querySelector('label');if(l)return (l.textContent||'');}
  return '';
}
function isProv(el){
  if(!el||el.tagName!=='INPUT')return false;
  if(/^(province|prov|استان)$/i.test(el.name||el.id||''))return true;
  return /استان/.test(labelOf(el));
}
function isCity(el){
  if(!el||el.tagName!=='INPUT')return false;
  if(/^(city|شهر)$/i.test(el.name||el.id||''))return true;
  var l=labelOf(el);
  return /شهر/.test(l)&&!/استان/.test(l);
}
function upgradeGeo(root){
  var scope=root||document;
  var inputs=Array.prototype.slice.call(scope.querySelectorAll('input'));
  inputs.forEach(function(pEl){
    if(pEl._zvGeo||!isProv(pEl))return;
    var container=pEl.closest('form,.fgrid,.mb,.mbody,.card')||scope;
    var cEl=null;
    var cands=container.querySelectorAll('input');
    for(var i=0;i<cands.length;i++){if(cands[i]!==pEl&&isCity(cands[i])&&!cands[i]._zvGeo){cEl=cands[i];break;}}
    pEl._zvGeo=true;
    var pName=pEl.name,pCls=pEl.className,pVal=findProv(pEl.value);
    var pSel=mkSelect(pCls,pName,pVal,PROV,'انتخاب استان');
    pSel.setAttribute('data-zvprov','1');
    if(pEl.required)pSel.required=true;
    pEl.parentNode.replaceChild(pSel,pEl);
    var cSel=null;
    function fillCity(keep){
      if(!cSel)return;
      var prov=pSel.value;
      var list=prov?(IRAN[prov]||[]):[];
      var want=keep?normFa(keep):normFa(cSel.value);
      var hit='';
      for(var i=0;i<list.length;i++)if(normFa(list[i])===want){hit=list[i];break;}
      if(!hit&&want)for(var j=0;j<list.length;j++)if(normFa(list[j]).indexOf(want)>=0){hit=list[j];break;}
      cSel.innerHTML='<option value="">'+(prov?'انتخاب شهر':'ابتدا استان')+'</option>'+
        list.map(function(c){return '<option value="'+c.replace(/"/g,'&quot;')+'"'+(c===hit?' selected':'')+'>'+c+'</option>';}).join('');
      cSel.disabled=!prov;
    }
    if(cEl){
      cEl._zvGeo=true;
      var cName=cEl.name,cCls=cEl.className,cVal=cEl.value;
      cSel=mkSelect(cCls,cName,'',[],'ابتدا استان');
      cSel.setAttribute('data-zvcity','1');
      if(cEl.required)cSel.required=true;
      cEl.parentNode.replaceChild(cSel,cEl);
      fillCity(cVal);
    }
    pSel.addEventListener('change',function(){fillCity('');if(cSel)cSel.dispatchEvent(new Event('change',{bubbles:true}));});
    if(window.decorate)try{window.decorate(pSel.parentNode);}catch(e){}
  });
}

/* ═════ ۴) ساعت — نرمال‌سازی ═════ */
function upgradeTime(root){
  var list=(root||document).querySelectorAll('input');
  Array.prototype.forEach.call(list,function(el){
    if(el._zvTime)return;
    var n=el.name||el.id||'';
    var isT=/^(requestTime|execTime|time|startTime|ساعت)$/i.test(n)||/ساعت/.test(labelOf(el));
    if(!isT)return;
    el._zvTime=true;
    if(el.type==='time'){el.type='text';el.placeholder='۱۷:۳۰';el.inputMode='numeric';}
    var t=timeOf(el.value);if(t)el.value=t;
    el.addEventListener('blur',function(){var v=timeOf(el.value);if(v)el.value=v;});
  });
}

/* ═════ ۵) پاک‌سازی نمایش تاریخ خراب ═════ */
function fixBrokenDates(root){
  var scope=root||document;
  var nodes=scope.querySelectorAll('.mchip,.kvi b,.ostat .v,.pstat .v,.hint,small,td,span');
  Array.prototype.forEach.call(nodes,function(el){
    if(el.children.length)return;
    var t=el.textContent||'';
    if(!/\d{4}\/\d{2}\/\d{2}/.test(t))return;
    var m=t.match(/(\d{4})\/(\d{2})\/(\d{2})/);
    if(!m)return;
    var y=+m[1];
    if(y>=1300&&y<=1500)return;
    var fixed=t.replace(/(\d{4})\/(\d{2})\/(\d{2})/g,function(all){
      var k=keyOf(all);if(!k)return all;
      var p=k.split('-'),j=g2j(+p[0],+p[1],+p[2]);
      if(j[0]<1300||j[0]>1500)return all;
      return fa(j[0]+'/'+pad(j[1])+'/'+pad(j[2]));
    });
    if(fixed!==t)el.textContent=fixed;
  });
}

/* ═════ ۶) اجرای خودکار ═════ */
function apply(root){
  try{upgradeDates(root);}catch(e){}
  try{upgradeGeo(root);}catch(e){}
  try{upgradeTime(root);}catch(e){}
  try{fixBrokenDates(root);}catch(e){}
}
window.zvUIApply=apply;
var t=null;
var mo=new MutationObserver(function(muts){
  var hit=false;
  for(var i=0;i<muts.length;i++){
    if(muts[i].addedNodes&&muts[i].addedNodes.length){hit=true;break;}
  }
  if(!hit)return;
  clearTimeout(t);
  t=setTimeout(function(){apply(document);},120);
});
function start(){
  apply(document);
  mo.observe(document.body,{childList:true,subtree:true});
  document.addEventListener('click',function(e){
    if(!e.target.closest('#zvCal')&&!e.target.closest('.zvDateBtn'))calClose();
  },true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')calClose();});
  window.addEventListener('scroll',function(){if(CAL.inp)calOpen(CAL.inp);},true);
  window.addEventListener('resize',function(){if(CAL.inp)calOpen(CAL.inp);});
  console.log('[zv-ui-fix] active');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);
else start();
})();
