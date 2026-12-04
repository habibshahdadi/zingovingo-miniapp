/* zv-api.js — پل RPC پنل → Apps Script */
(function(){'use strict';
if(window.google&&window.google.script&&window.google.script.run)return;
var meta=document.querySelector('meta[name="zv-api-url"]');
var API_URL=meta?String(meta.content||'').trim():'';
var TIMEOUT=30000;
function rpc(fn,args){return new Promise(function(resolve,reject){
  if(!API_URL){reject(new Error('meta[name=zv-api-url] خالی است.'));return;}
  var done=false,ctrl=('AbortController' in window)?new AbortController():null;
  var timer=setTimeout(function(){if(done)return;done=true;if(ctrl)ctrl.abort();
    reject(new Error('خطای ارتباط با سرور: پاسخ سرور در زمان مقرر نرسید. اتصال اینترنت یا فیلترشکن را بررسی کنید.'));},TIMEOUT);
  fetch(API_URL,{method:'POST',redirect:'follow',
    headers:{'Content-Type':'text/plain;charset=utf-8'},
    body:JSON.stringify({fn:fn,args:args}),signal:ctrl?ctrl.signal:undefined})
  .then(function(r){
    if(r.status===401||r.status===403)throw new Error('دسترسی رد شد (HTTP '+r.status+'): دسترسی Deploy باید روی Anyone باشد.');
    if(r.status===404)throw new Error('وب‌اپ یافت نشد (404): مسیر /exec یا Deployment معتبر نیست.');
    if(!r.ok)throw new Error('خطای HTTP '+r.status);
    return r.text();})
  .then(function(txt){
    if(done)return;done=true;clearTimeout(timer);
    var j;try{j=JSON.parse(txt);}catch(e){throw new Error('پاسخ JSON نیست؛ Bridge.gs نصب یا Deploy جدید ساخته نشده. آغاز پاسخ: '+txt.slice(0,60));}
    if(j&&j.__ok===false)throw new Error(j.__error||'خطای سرور');
    resolve(j&&('data' in j)?j.data:j);})
  .catch(function(err){
    if(done)return;done=true;clearTimeout(timer);
    var m=String(err&&err.message||err);
    if(/Failed to fetch|NetworkError|Load failed/i.test(m))
      reject(new Error('خطای شبکه/CORS: مرورگر به script.google.com نرسید. ping=1 را تست کنید؛ اگر در مرورگر باز شد ولی اینجا نه، فیلترشکن یا دسترسی Anyone مشکل است.'));
    else reject(err);});
});}
function chain(s,f){
  var base={withSuccessHandler:function(cb){return chain(cb,f);},withFailureHandler:function(cb){return chain(s,cb);}};
  return new Proxy(base,{get:function(t,k){
    if(k in t)return t[k];
    if(typeof k!=='string')return undefined;
    return function(){var a=Array.prototype.slice.call(arguments);
      rpc(k,a).then(function(v){if(s)s(v);},function(e){if(f)f(e);else console.error('[zv-api]',e);});};}});
}
window.google=window.google||{};window.google.script=window.google.script||{};
window.google.script.run=chain(null,null);
window.__zvApi={rpc:rpc,url:API_URL};
})();
