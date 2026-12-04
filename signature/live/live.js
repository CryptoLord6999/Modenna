/* Read-only release status and explicit restore using the existing authorized APIs. */
(()=>{
 const priorRender=render,priorSignIn=signedIn;
 let sequence=0;
 const panel=$('live-panel'),rev=$('live-revision'),restore=$('live-restore');
 function clear(){
   sequence++;panel.hidden=true;
   $('live-version').textContent='';$('live-approval').textContent='';$('live-publication').textContent='';
   $('live-quality').replaceChildren();$('live-revisions').hidden=true;rev.replaceChildren();$('live-message').textContent='';
 }
 async function refreshLive(){
   clear();
   const r=order,u=user;if(!r?.incoming||!u)return;
   const seq=sequence;panel.hidden=false;
   $('live-version').textContent=r.revision?'Версия '+r.revision:'Макет ещё не сохранён';
   $('live-approval').textContent=r.approved?'Согласована версия '+r.approved.revision:r.submitted?'На согласовании версия '+r.submitted.revision:'Не согласована';
   const quality=$('live-quality');
   if(u.role!=='client'){
     for(const [key,label] of Object.entries(checks)){
       const li=document.createElement('li');li.textContent=(r.quality?.[key]===true?'Пройдено · ':'Не подтверждено · ')+label;quality.append(li);
     }
   }
   if(u.role==='operator'&&r.operatorAssigned&&r.status==='in_work'&&r.revision>1){
     $('live-revisions').hidden=false;
     for(let i=r.revision-1;i>=Math.max(1,r.revision-100);i--){const o=document.createElement('option');o.value=String(i);o.textContent='Версия '+i;rev.append(o)}
   }
   $('live-publication').textContent='Проверяем…';
   try{
     const meta=await api('orders/'+r.id+'/publication');
     if(seq!==sequence||order?.id!==r.id||order.version!==r.version||user!==u)return;
     $('live-publication').textContent=meta?('Версия '+meta.revision+(meta.active?' опубликована':' снята с публикации')):'Не опубликована';
     if(meta?.active&&meta.revision!==r.revision)$('live-publication').textContent+=' · черновик не влияет на публичную визитку';
   }catch{if(seq===sequence)$('live-publication').textContent='Статус недоступен. Обновите заказ.'}
 }
 restore.onclick=async()=>{
   if(busy||pending||!user||user.role!=='operator'||!order?.operatorAssigned||order.status!=='in_work')return;
   const r=order,revision=Number(rev.value);
   if(!Number.isInteger(revision)||revision<1||revision>=r.revision)return;
   if(!confirm('Восстановить версию '+revision+' как новый черновик? Несохранённые изменения на холсте будут потеряны. Публичная визитка не изменится.'))return;
   busy=true;restore.disabled=true;
   try{
     const old=await api('orders/'+r.id+'/revisions/'+revision);
     if(order?.id!==r.id||order.version!==r.version)throw Error('Заказ изменился');
     order=await api('orders/'+r.id+'/actions',{action:'save',expectedVersion:r.version,payload:{design:old.design}});
     resetFrame();await load();render();report('Черновик восстановлен на сервере');
     $('live-message').textContent='Восстановлена версия '+revision+'. Для публикации нужно новое согласование.';
   }catch(e){$('live-message').textContent=e.message;report(e.message)}
   finally{busy=false;restore.disabled=false}
 };
 signedIn=function(u){priorSignIn(u);clear()};
 render=function(){priorRender();refreshLive()};
 clear();
})();


// Reorganize only the existing authorized publication controls; never create URLs or actions.
(()=>{
 const root=$('actions');
 function group(){
  const children=[...root.children];
  const links=children.filter(e=>e.tagName==='A'&&['Открыть визитку','QR','vCard','NFC'].includes(e.textContent));
  const open=links.find(e=>e.textContent==='Открыть визитку');
  if(open&&links.length===4){
   const section=document.createElement('section'),heading=document.createElement('h3');
   section.className='perfection-distribution';section.setAttribute('aria-label','Поделиться визиткой');
   heading.textContent='Поделиться визиткой';section.append(heading);
   open.before(section);open.classList.add('perfection-public-open');
   for(const link of links)section.append(link);
   const version=children.find(e=>e.tagName==='SPAN'&&e.textContent.startsWith('Опубликована версия '));
   if(version){version.classList.add('perfection-published-version');section.append(version)}
  }
  for(const b of root.querySelectorAll('button'))if(b.textContent==='Снять с публикации')b.classList.add('perfection-pause');
 }
 new MutationObserver(group).observe(root,{childList:true});
 group();
})();
