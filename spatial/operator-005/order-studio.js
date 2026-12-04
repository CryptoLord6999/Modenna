(()=>{'use strict';
const fields=['name','role','phone','telegram','instagram'], $=id=>document.getElementById(id);
const main=document.querySelector('main'), frame=$('preview'), baseRefresh=refresh, baseMake=makeCard;
const orderId=new URL(location.href).searchParams.get('order');
const storeKey='unity005-order:'+orderId, maxHistory=16;
let incoming=null;try{incoming=JSON.parse(sessionStorage.getItem('modenna.unity005.order:'+orderId))}catch{}
const eligible=/^TEST-[0-9A-F]{24}$/.test(orderId||'')&&incoming?.id===orderId&&incoming.status==='in_work';
let history=[],cursor=-1,db=null,timer=null,ready=false,applying=false,editing=false,writeChain=Promise.resolve(),saveVersion=0,renderVersion=0;
const token=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
const toolbar=document.createElement('div');toolbar.className='unity-tools';toolbar.innerHTML='<button id="u-edit" aria-pressed="false">Правка на холсте</button><button id="u-undo" aria-label="Отменить">↶</button><button id="u-redo" aria-label="Повторить">↷</button><button id="u-history">История</button><button id="u-fields">Поля</button><span id="u-save" role="status">Загрузка черновика…</span>';
document.querySelector('.previewhead').after(toolbar);
const panel=document.createElement('section');panel.id='u-panel';panel.hidden=true;panel.setAttribute('aria-label','История изменений');toolbar.after(panel);
const help=document.createElement('p');help.className='u-help';help.textContent='Включите правку, нажмите на имя или профессию. Нажатие на портрет открывает поле загрузки.';toolbar.after(help);
document.querySelector('header span').textContent='STUDIO / UNITY 005';
document.title='Modenna — Unity 003';
function snapshot(){return {selected,portrait,objects:structuredClone(objects),fields:Object.fromEntries(fields.map(k=>[k,$(k).value]))}}
function validImage(x){return typeof x==='string'&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x)&&x.length<15000000}
function validState(s){if(!s||!Object.hasOwn(labels,s.selected)||!validImage(s.portrait)||!s.fields||!fields.every(k=>typeof s.fields[k]==='string'&&s.fields[k].length<=512)||!s.objects)return false;
 const a=Object.keys(PACK.objects),b=Object.keys(s.objects);return a.length===b.length&&a.every(k=>Array.isArray(s.objects[k])&&s.objects[k].length===PACK.objects[k].length&&s.objects[k].every((o,i)=>o&&typeof o.title==='string'&&o.title.length<=120&&Array.isArray(o.photos)&&o.photos.length===PACK.objects[k][i].photos.length&&o.photos.every(p=>Array.isArray(p)&&validImage(p[0])&&typeof p[1]==='string'&&p[1].length<=2000)))}
function openDB(){return new Promise((resolve,reject)=>{if(!window.indexedDB)return reject(Error('IndexedDB недоступна'));const r=indexedDB.open('modenna-unity-studio',1);r.onupgradeneeded=()=>r.result.createObjectStore('drafts');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Хранилище занято'))})}
function readDB(){return new Promise((resolve,reject)=>{const tx=db.transaction('drafts','readonly'),r=tx.objectStore('drafts').get(storeKey);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function persist(){if(!db){$('u-save').textContent='Только в этой вкладке';return}
 const revision=++saveVersion,payload=structuredClone({schema:1,history,cursor});$('u-save').textContent='Сохранение…';
 writeChain=writeChain.catch(()=>{}).then(()=>new Promise((resolve,reject)=>{const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put(payload,storeKey);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})).then(()=>{if(revision===saveVersion)$('u-save').textContent='Сохранено локально'},()=>{if(revision===saveVersion)$('u-save').textContent='Не сохранено · экспортируйте HTML'});
}
function controls(){$('u-undo').disabled=cursor<=0||busy>0;$('u-redo').disabled=cursor>=history.length-1||busy>0;if(!panel.hidden){panel.replaceChildren();const h=document.createElement('strong');h.textContent='История · '+history.length+' версий';panel.append(h);history.forEach((v,i)=>{const b=document.createElement('button');b.type='button';b.textContent=(i===cursor?'● ':'')+new Date(v.time).toLocaleTimeString('ru-RU')+' · '+v.label;b.disabled=busy>0||i===cursor;b.onclick=()=>jump(i);panel.append(b)})}}
function checkpoint(label='Изменение'){if(!ready||applying||busy)return false;const s=snapshot();if(!validState(s)){$('u-save').textContent='Проверьте длину полей';return false}
 if(cursor>=0&&JSON.stringify(history[cursor].state)===JSON.stringify(s)){controls();return false}
 history=history.slice(0,cursor+1);history.push({time:Date.now(),label,state:s});if(history.length>maxHistory)history.shift();cursor=history.length-1;controls();persist();return true}
function flush(label='Изменение'){clearTimeout(timer);timer=null;return checkpoint(label)}
function schedule(label='Изменение'){clearTimeout(timer);timer=setTimeout(()=>{timer=null;if(checkpoint(label))baseRefresh()},350)}
function apply(s){applying=true;selected=s.selected;portrait=s.portrait;objects=structuredClone(s.objects);for(const k of fields)$(k).value=s.fields[k];$('portrait').value='';$('catalog').hidden=selected==='one';buttons();renderObjects();baseRefresh();applying=false;controls()}
function jump(i){if(!ready||busy)return;if(timer){flush();if(i>=history.length)return}if(i<0||i>=history.length)return;cursor=i;apply(history[i].state);persist()}
$('u-undo').onclick=()=>{flush();jump(cursor-1)};$('u-redo').onclick=()=>{flush();jump(cursor+1)};
$('u-history').onclick=()=>{flush();panel.hidden=!panel.hidden;controls()};
function reveal(id){const el=$(id);el.scrollIntoView({block:'center',behavior:'smooth'});el.focus({preventScroll:true});if(id==='portrait')report('Выберите новый портрет в поле загрузки')}
$('u-fields').onclick=()=>reveal('name');
$('u-edit').onclick=()=>{flush();editing=!editing;$('u-edit').setAttribute('aria-pressed',String(editing));baseRefresh()};
function canvasBridge(key,version){
 const send=(kind,field,value)=>parent.postMessage({type:'unity003',token:key,version,kind,field,value},'*');
 const targets=[['#name','name'],['.identity p','role'],['.portrait','portrait']];
 for(const [selector,field] of targets){const el=document.querySelector(selector);if(!el)continue;el.tabIndex=0;el.style.cursor=field==='portrait'?'pointer':'text';el.style.outline='1px dashed rgba(160,160,160,.8)';el.style.outlineOffset='3px';el.setAttribute('aria-label','Редактировать '+field);
 const activate=e=>{if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;if(e.target!==el&&e.target.tagName==='INPUT')return;e.preventDefault();e.stopImmediatePropagation();
 if(field==='portrait'){send('photo',field);return}if(el.querySelector('input'))return;
 const initial=el.textContent,input=document.createElement('input');input.type='text';input.value=initial;input.maxLength=field==='name'?60:120;input.setAttribute('aria-label',field==='name'?'Имя на холсте':'Профессия на холсте');input.style.cssText='width:100%;min-width:0;box-sizing:border-box;font:inherit;color:inherit;background:rgba(80,80,80,.22);border:0;border-bottom:1px solid currentColor;text-align:inherit;padding:0';el.replaceChildren(input);input.focus();input.select();let finished=false;
 const finish=cancel=>{if(finished)return;finished=true;const v=input.value.trim();el.textContent=cancel||!v?initial:v;if(!cancel&&v&&v!==initial)send('text',field,v)};
 input.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.isComposing)return;if(ev.key==='Enter'||ev.key==='Escape'){ev.preventDefault();finish(ev.key==='Escape')}});
 input.addEventListener('click',ev=>ev.stopPropagation());input.addEventListener('pointerdown',ev=>ev.stopPropagation());input.addEventListener('touchstart',ev=>ev.stopPropagation(),{passive:true});input.onblur=()=>finish(false)
 };el.addEventListener('click',activate,true);el.addEventListener('keydown',activate,true)}
}
makeCard=function(demo){const html=baseMake(demo);if(!demo||!editing)return html;const bridge='('+canvasBridge.toString()+')('+JSON.stringify(token)+','+(++renderVersion)+');';return html.replace(/<\/body>/i,'<script>'+bridge+'<'+'/script></body>')};
window.addEventListener('message',e=>{const m=e.data;if(e.source!==frame.contentWindow||!m||m.type!=='unity003'||m.token!==token||m.version!==renderVersion||!editing||!ready||busy)return;
 if(m.kind==='photo'&&m.field==='portrait'){reveal('portrait');return}
 if(m.kind==='text'&&['name','role'].includes(m.field)&&typeof m.value==='string'&&m.value.trim()&&m.value.length<=$(m.field).maxLength){flush();$(m.field).value=m.value.trim();checkpoint('Холст · '+(m.field==='name'?'имя':'профессия'));baseRefresh()}});
refresh=function(){baseRefresh();if(ready&&!applying&&!busy)checkpoint('Макет')};
document.addEventListener('input',e=>{if(!ready||applying||!main.contains(e.target)||e.target.type==='file')return;if(fields.includes(e.target.id)||$('objects').contains(e.target)){if($('objects').contains(e.target)&&e.target.getAttribute('aria-label')?.startsWith('Описание'))e.target.maxLength=2000;schedule('Содержание')}});
document.addEventListener('change',e=>{if(!ready||e.target.type==='file')return;if(fields.includes(e.target.id)||$('objects').contains(e.target)){if(flush('Содержание'))baseRefresh()}});
window.addEventListener('pagehide',()=>{if(timer)flush()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)flush()});
document.addEventListener('keydown',e=>{if(!ready||e.target.matches('input,textarea,[contenteditable]')||!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=='z')return;e.preventDefault();(e.shiftKey?$('u-redo'):$('u-undo')).click()});
main.inert=true;
(async()=>{try{if(!eligible)throw Error('Заказ недоступен');db=await openDB();const saved=await readDB();if(saved&&saved.schema===1&&Array.isArray(saved.history)&&saved.history.length>0&&saved.history.length<=maxHistory&&Number.isInteger(saved.cursor)&&saved.cursor>=0&&saved.cursor<saved.history.length&&saved.history.every(v=>Number.isFinite(v.time)&&typeof v.label==='string'&&validState(v.state))){history=saved.history;cursor=saved.cursor;apply(history[cursor].state);$('u-save').textContent='Черновик восстановлен'}else if(saved){$('u-save').textContent='Повреждённая история не загружена'}else{const b=incoming.incoming.brief;apply(incoming.design||{selected:b.template,portrait:b.photo||PACK.portrait,objects:structuredClone(PACK.objects),fields:{name:b.name,role:b.role,...b.contacts}})}}
 catch(e){db=null;$('u-save').textContent='Локальное сохранение недоступно'}
 finally{if(!eligible){$('u-save').textContent='Заказ недоступен';return}if(!history.length){const b=incoming.incoming.brief;apply(incoming.design||{selected:b.template,portrait:b.photo||PACK.portrait,objects:structuredClone(PACK.objects),fields:{name:b.name,role:b.role,...b.contacts}})}ready=true;main.inert=false;if(!history.length)checkpoint('Начало');controls()}
})();
window.addEventListener('message',e=>{const m=e.data;if(e.origin!==location.origin||e.source!==parent||m?.type!=='unity005-save'||m.id!==orderId||typeof m.nonce!=='string')return;let design,error;try{if(!eligible||!ready||busy)throw Error('Редактор ещё не готов');if(!validState(snapshot()))throw Error('Проверьте макет');baseMake(false);flush();design=snapshot()}catch(err){error=err.message}parent.postMessage({type:'unity005-snapshot',id:orderId,nonce:m.nonce,design,error},location.origin)});
})();