// Reuse existing authenticated dashboard request and generation guard.
const baseApi=api,baseLoad=load;
function clear(message){
 for(const id of ['production','awaiting','approved','active','paused','cancelled'])$('union-'+id).textContent='—';
 $('union-share').textContent='Доля текущего портфеля';$('union-snapshot-status').textContent=message;
}
function show(d){
 const s=summarize(d);
 for(const [id,value] of Object.entries({production:s.production,awaiting:s.approvals,approved:s.approved,...s.subscriptions}))$('union-'+id).textContent=String(value);
 $('union-share').textContent=s.approvedShare===null?'Нет заказов':s.approvedShare+'% текущего портфеля';
 $('union-snapshot-status').textContent='Данные сервера';
}
api=async function(path,data){
 const g=generation,isDashboard=path.startsWith('dashboard?');
 try{const d=await baseApi(path,data);if(isDashboard&&g===generation){try{show(d)}catch{clear('Срез недоступен')}}return d}
 catch(e){if(isDashboard&&g===generation)clear('Срез недоступен');throw e}
};
load=function(){clear('Загрузка…');return baseLoad()};
clear('Загрузка…');load();
