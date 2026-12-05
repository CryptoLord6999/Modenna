'use strict';
const $=id=>document.getElementById(id);
const roles={
 client:{title:'Ваш цифровой образ.',label:'Клиент',description:'Продолжите примерку, откройте свои заказы или восстановите доступ.',main:'orders',keys:['fitting','orders','recovery']},
 operator:{title:'Производство.',label:'Оператор',description:'Откройте настоящую очередь и творческую студию назначенного заказа.',main:'command',keys:['command']},
 owner:{title:'Управление.',label:'Директор',description:'Перейдите к финансовой аналитике, производственным показателям и заказам.',main:'executive',keys:['executive','command']}
};
const links={fitting:['Примерка','/client'],orders:['Мои заказы','/desk'],recovery:['Восстановление доступа','/access'],command:['Производство и студия','/desk'],executive:['Управление','/director']};
let seq=0,controller=null,signingOut=false;
function clear(){
 for(const id of ['guest','workspace','error','dock','logout'])$(id).hidden=true;
 document.body.classList.remove('signed-in');$('heading').textContent='Ваше пространство.';
 for(const id of ['count','count-note','role-label','workspace-title','role-description'])$(id).textContent='';
 for(const id of ['spaces','dock'])$(id).replaceChildren();
 $('primary').removeAttribute('href');$('primary').textContent='';
}
function anchor(label,href){const a=document.createElement('a');a.textContent=label;a.href=href;return a}
function showGuest(){clear();$('status').textContent='Вы не вошли в кабинет.';$('guest').hidden=false}
function showError(message='Не удалось проверить доступ. Попробуйте обновить.'){clear();$('status').textContent=message;$('error').hidden=false}
function render(v){
 const role=Object.hasOwn(roles,v?.role)?roles[v.role]:null,q=v?.queue;
 if(!role||v.contract!=='union-001'||q?.limit!==200||!Number.isInteger(q.visibleCount)||q.visibleCount<0||q.visibleCount>200||q.mayBeTruncated!==(q.visibleCount===200)||!Array.isArray(v.navigation)||v.navigation.length!==role.keys.length)throw Error('Context mismatch');
 for(const [i,key] of role.keys.entries()){
  const n=v.navigation[i];if(n?.key!==key||n.href!==links[key][1]||n.label!==links[key][0])throw Error('Navigation mismatch');
 }
 clear();document.body.classList.add('signed-in');$('heading').textContent=role.title;$('status').textContent='Подключено к серверному ядру Modenna.';
 $('role-label').textContent=role.label;$('workspace-title').textContent=links[role.main][0];$('role-description').textContent=role.description;
 $('primary').href=links[role.main][1];$('primary').textContent='Открыть пространство';
 $('count').textContent=String(q.visibleCount)+(q.mayBeTruncated?'+':'');$('count-note').textContent=q.mayBeTruncated?'Показана первая страница из 200 заказов.':'Заказы, доступные вашей роли.';
 const home=anchor('Обзор','/union');home.setAttribute('aria-current','page');$('dock').append(home);
 for(const key of role.keys){$('spaces').append(anchor(...links[key]));$('dock').append(anchor(...links[key]))}
 for(const id of ['workspace','dock','logout'])$(id).hidden=false;
}
async function load(){
 if(signingOut)return;
 const current=++seq;controller?.abort();controller=new AbortController();const signal=controller.signal;
 clear();$('status').textContent='Проверяем доступ…';
 const timer=setTimeout(()=>controller&&current===seq&&controller.abort(),10000);
 try{
  const res=await fetch('/api/union/context',{credentials:'same-origin',cache:'no-store',signal});
  if(current!==seq)return;
  if(res.status===401){showGuest();return}
  if(!res.ok)throw Error('Unavailable');
  const v=await res.json();if(current===seq)render(v);
 }catch(e){if(current===seq)showError()}finally{clearTimeout(timer)}
}
$('refresh').onclick=load;
$('logout').onclick=async()=>{
 if(signingOut)return;signingOut=true;++seq;controller?.abort();clear();$('status').textContent='Завершаем сессию…';
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),10000);
 try{
  const r=await fetch('/api/logout',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}',signal:abort.signal,cache:'no-store'});
  if(!r.ok&&r.status!==401)throw Error('Logout failed');showGuest();
 }catch{showError('Не удалось подтвердить выход. Проверьте сессию в кабинете.')}finally{clearTimeout(timer);signingOut=false}
};
window.addEventListener('pagehide',()=>{++seq;controller?.abort();clear()});
window.addEventListener('pageshow',load);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){++seq;controller?.abort();clear()}else load()});
