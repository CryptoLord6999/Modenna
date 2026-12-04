// Optional real-renderer preview in the synthetic Native lab, no publication.
const keys=['contact','original','poster','winter','light','one'];
const descriptions={
 contact:'Портрет, контакты и навигация по портфолио.',
 original:'Авторская обложка и последовательное раскрытие объектов.',
 poster:'Афишная композиция и акцент на визуальной истории.',
 winter:'Светлая атмосфера и спокойная редакционная композиция.',
 light:'Композиция с акцентом на свет и последовательность кадров.',
 one:'Одна страница, три контактных действия, без каталога.'
};
export function installExperience({active,current,focusField}){
 const $=id=>document.getElementById(id);
 const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e};
 const sample=$('sample-card'),caption=document.querySelector('.canvas-caption');
 const toolbar=make('div','native-preview-toolbar');
 const toggle=make('button','mdn-button mdn-button--quiet','Оригинальный макет');toggle.type='button';toggle.id='native-preview-toggle';toggle.setAttribute('aria-pressed','false');
 const notice=make('p','native-preview-note','Откройте оригинальную композицию на учебных данных.');notice.id='native-preview-status';notice.setAttribute('role','status');
 toolbar.append(toggle,notice);sample.before(toolbar);
 const host=make('div','native-preview-host');host.id='native-preview-host';host.hidden=true;sample.after(host);
 let enabled=false,frame=null,key=null,ready=false,seq=0,timer=0,lastSent='';
 function cancel(){clearTimeout(timer);timer=0;}
 function fallback(message){document.body.classList.remove('native-preview-active');cancel();frame?.remove();frame=null;key=null;ready=false;lastSent='';host.hidden=true;sample.hidden=false;caption.hidden=false;notice.textContent=message;}
 function post(){if(!ready||!frame||current()!=='studio')return;const o=active(),fingerprint=JSON.stringify([o.id,o.name,o.role,o.format]);if(lastSent===fingerprint)return;lastSent=fingerprint;
  frame.contentWindow.postMessage({kind:'mdn-native-fields',key,seq:++seq,name:o.name,role:o.role},'*');
 }
 function refresh(){
  const viewing=enabled&&current()==='studio';
  document.body.classList.toggle('native-preview-active',viewing);
  if(!viewing)return;
  const o=active();if(!keys.includes(o.format))return;
  if(frame&&key===o.format){post();return}
  cancel();frame?.remove();key=o.format;ready=false;lastSent='';sample.hidden=false;caption.hidden=false;host.hidden=true;
  const next=make('iframe','native-preview-frame');next.id='native-preview-frame';next.title='Оригинальная композиция · '+o.format;next.setAttribute('sandbox','allow-scripts');next.referrerPolicy='no-referrer';
  frame=next;next.src='previews/'+key+'.html';host.replaceChildren(next);
  notice.textContent='Загрузка оригинальной композиции…';
  timer=setTimeout(()=>{if(frame===next&&host.hidden){enabled=false;toggle.setAttribute('aria-pressed','false');toggle.textContent='Оригинальный макет';fallback('Оригинальный макет недоступен. Учебный холст сохранён.');}},6000);
 }
 toggle.onclick=()=>{enabled=!enabled;toggle.setAttribute('aria-pressed',String(enabled));toggle.textContent=enabled?'Учебный макет':'Оригинальный макет';
  if(enabled)refresh();else fallback('Откройте оригинальную композицию на учебных данных.');
 };
 window.addEventListener('message',e=>{
  const d=e.data;if(!frame||e.source!==frame.contentWindow||e.origin!=='null'||!d||d.kind!=='mdn-native-preview'||d.key!==key)return;
  if(d.type==='ready'){ready=true;post();}
  if(d.type==='applied'&&d.seq===seq&&ready){cancel();host.hidden=false;sample.hidden=true;caption.hidden=true;notice.textContent='Оригинальная композиция · учебные данные. Нажмите имя или профессию для редактирования.';}
  if(d.type==='edit'&&ready&&!host.hidden&&current()==='studio'&&['name','role'].includes(d.field))focusField(d.field);
 });
 for(const b of $('formats').querySelectorAll('button[data-format]')){const d=make('small','native-format-description',descriptions[b.dataset.format]);b.append(d);}
 return {refresh};
}
