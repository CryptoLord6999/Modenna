/* Display only. Sharing uses existing authorized links, never fabricated URLs or writes. */
(()=>{
 const get=id=>document.getElementById(id);
 const root=get('actions'),panel=get('live-panel'),context=get('union-release-context'),next=get('union-release-next');
 const previous={render,signedIn};
 const clientAdvice={received:'Заявка принята. Дождитесь подготовки макета.',in_work:'Макет в работе. Опубликованная версия не меняется при редактировании.',review:'Макет проверяется. Публичная визитка не меняется.',awaiting:'Проверьте именно переданную на согласование версию.',approved:'Управляйте согласованной версией. Для выпуска требуется явное подтверждение.'};
 const staffAdvice={received:'Возьмите заказ в работу.',in_work:'Сохраните макет. Публичная версия защищена от изменений черновика.',review:'Пройдите контроль качества перед согласованием.',awaiting:'Дождитесь согласования клиентом.',approved:'Согласованная версия доступна клиенту для выпуска.'};
 function removeSharing(){for(const el of root.querySelectorAll('.union-share-link'))el.remove()}
 function sync(){
  const allowed=Boolean(user&&order?.incoming&&!panel.hidden);
  context.hidden=!allowed;
  const message=allowed?((user.role==='client'?clientAdvice:staffAdvice)[order.status]||'Проверьте состояние выпуска.'):'';
  if(next.textContent!==message)next.textContent=message;
  if(!allowed){removeSharing();return}
  const group=root.querySelector('.perfection-distribution');
  if(!group){removeSharing();return}
  const links=[...group.querySelectorAll('a[href]')],open=links.find(a=>a.classList.contains('perfection-public-open'));
  let url;
  try{
   if(!open||links.length!==4)throw Error();
   const parsed=new URL(open.href);
   if(parsed.origin!==location.origin||!/^\/c\/[A-Za-z0-9_-]{22}$/.test(parsed.pathname)||parsed.search||parsed.hash)throw Error();
   url=parsed.href;
   for(const [label,suffix] of [['QR','/qr.png'],['vCard','/contact.vcf'],['NFC','/nfc.ndef']])if(!links.some(a=>a.textContent===label&&a.href===url+suffix))throw Error();
  }catch{removeSharing();return}
  let field=group.querySelector('.union-share-link');
  if(!field){
   field=document.createElement('div');field.className='union-share-link';
   const label=document.createElement('label'),input=document.createElement('input'),button=document.createElement('button');
   label.htmlFor='union-public-url';label.textContent='Постоянная ссылка';
   input.id='union-public-url';input.type='text';input.readOnly=true;input.autocomplete='off';input.spellcheck=false;
   button.id='union-select-link';button.type='button';button.textContent='Выделить ссылку';
   button.onclick=()=>{input.focus();input.select()};
   field.append(label,input,button);group.append(field);
  }
  const input=field.querySelector('input');if(input.value!==url)input.value=url;
 }
 render=function(){previous.render();sync()};
 signedIn=function(u){previous.signedIn(u);sync()};
 const observer=new MutationObserver(sync);
 observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
 observer.observe(panel,{attributes:true,attributeFilter:['hidden']});
 sync();
})();
