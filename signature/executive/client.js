/* Only the authenticated client's own authorized queue and service record. */
(()=>{
 const priorQueue=queue,priorSignedIn=signedIn,priorRender=render;
 let sequence=0;
 const root=$('client-service'),overview=$('client-overview');
 const stages={received:'Заявка принята. Оператор возьмёт её в работу.',in_work:'Оператор готовит макет.',review:'Макет проходит контроль качества.',awaiting:'Откройте макет и согласуйте версию или запросите доработку.',approved:'Управляйте публикацией или запросите обновление.'};
 const labels={active:'Активна',paused:'Пауза',cancelled:'Закрыта'};
 function clear(){sequence++;root.hidden=true;$('client-next').textContent='';$('client-plan').textContent=''}
 function syncSurface(){
   if(user?.role==='client'){
     document.body.dataset.mdnSurface='client';
     if($('identity').textContent!=='Мой кабинет')$('identity').textContent='Мой кабинет';
   }else if(document.body.dataset.mdnSurface==='client')delete document.body.dataset.mdnSurface;
 }
 // The initial desk session check captures the original signedIn before await.
 // Synchronize on the subsequent authorized queue load as well.
 function updateQueue(){syncSurface();const client=user?.role==='client';overview.hidden=!client;if(!client){overview.textContent='';return}const open=rows.filter(x=>x.status!=='approved').length;overview.textContent='Доступно заказов: '+rows.length+' (до 200) · в процессе: '+open}
 async function show(){syncSurface();clear();const r=order,u=user;if(u?.role!=='client'||!r?.incoming)return;const seq=sequence;root.hidden=false;$('client-next').textContent=stages[r.status]||'Откройте заказ';$('client-plan').textContent='Проверяем состояние обслуживания…';
   try{const d=await api('client/service/'+r.id);if(seq!==sequence||user!==u||order?.id!==r.id||order.version!==r.version)return;
     $('client-plan').textContent=d.subscription?('Подписка: '+labels[d.subscription.status]+' · '+new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB'}).format(Number(d.subscription.amount)/100)+' / мес.'): 'Подписка не оформлена';
   }catch{if(seq===sequence)$('client-plan').textContent='Состояние обслуживания недоступно. Обновите заказ.'}
 }
 queue=function(){priorQueue();updateQueue()};
 signedIn=function(u){priorSignedIn(u);clear();updateQueue()};
 render=function(){priorRender();show()};
 $('search').oninput=queue;
 clear();updateQueue();
})();
