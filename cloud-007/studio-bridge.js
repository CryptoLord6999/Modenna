main.inert=true;
const initial=CLOUD_INITIAL.design;apply({...initial,portrait:initial.portrait||PACK.portrait,objects:initial.objects||structuredClone(PACK.objects)});ready=true;main.inert=false;checkpoint('Начало');
$('u-save').textContent='Серверный черновик · сохраните изменения';
window.addEventListener('message',e=>{const m=e.data;if(e.origin!==location.origin||e.source!==parent||m?.type!=='cloud007-save'||m.id!==CLOUD_INITIAL.id||typeof m.nonce!=='string')return;let design,error;try{if(busy||!ready)throw Error('Редактор занят');const s=snapshot();if(!validState(s))throw Error('Проверьте макет');baseMake(false);flush();design=s}catch(err){error=err.message}parent.postMessage({type:'cloud007-snapshot',id:CLOUD_INITIAL.id,nonce:m.nonce,design,error},location.origin)});
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.type==='cloud007-saved'&&e.data.id===CLOUD_INITIAL.id)$('u-save').textContent='Сохранено на сервере'});
