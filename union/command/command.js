/* Presentation only: existing scoped rows, order and controls remain authoritative. */
(()=>{
 const get=id=>document.getElementById(id);
 const context=get('union-order-context'),next=get('union-next');
 const previous={queue,render,signedIn};
 const guidance={
 received:'Возьмите заявку в работу, чтобы открыть данные и студию.',
 in_work:'Подготовьте макет в студии. Сохраните изменения перед контролем качества.',
 review:'Подтвердите проверки качества, затем передайте макет на согласование.',
 awaiting:'Ожидается решение клиента. При необходимости отправьте макет на доработку.',
 approved:'Согласованная версия готова к действиям, доступным клиенту.'
 };
 function sync(){
  const operator=user?.role==='operator';
  if(operator)document.body.dataset.unionCommand='005';else delete document.body.dataset.unionCommand;
  get('union-home').hidden=get('union-queue-label').hidden=!operator;
  context.hidden=!operator;
  const r=operator?order:null;
  next.textContent=operator?(r?(guidance[r.status]||'Откройте доступные действия заказа.'):'Выберите заказ в очереди.'):''; 
  get('union-focus-actions').hidden=!r||!get('actions').querySelector('button:not([disabled]),a[href]');
  get('union-focus-canvas').hidden=!r||get('canvas').hidden;
  get('union-focus-quality').hidden=!r||r.status!=='review'||!get('qc').querySelector('input');
  get('union-focus-history').hidden=!r||!get('history').children.length;
 }
 function jump(id){const el=get(id);if(!el||el.hidden||user?.role!=='operator')return;el.scrollIntoView({block:'start',behavior:'auto'});if(!el.matches('input,button,a,iframe'))el.tabIndex=-1;el.focus({preventScroll:true})}
 for(const [suffix,id] of Object.entries({queue:'search',actions:'actions',canvas:'canvas',quality:'qc',history:'history'})){
  const b=get('union-focus-'+suffix);b.onclick=()=>{if(!b.hidden&&!context.hidden)jump(id)};
 }
 queue=function(){previous.queue();sync()};
 render=function(){previous.render();sync()};
 signedIn=function(u){previous.signedIn(u);sync()};
 get('search').oninput=queue;
 // Publication actions can arrive asynchronously; observe only original controls, not this panel.
 const observer=new MutationObserver(sync);
 for(const id of ['actions','qc','history'])observer.observe(get(id),{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','href']});
 observer.observe(get('canvas'),{attributes:true,attributeFilter:['hidden']});
 sync();
})();
