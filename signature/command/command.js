/* No new API or permissions: enhance the existing role-scoped queue only. */
(()=>{
  const originalQueue=queue,originalSignedIn=signedIn,originalRender=render;
  const filterRoot=$('command-filter'),summary=$('command-summary'),empty=$('command-empty');
  const scope={all:'Все заказы',...statuses};
  let filter='all';
  const controls=new Map();
  for(const [key,label] of Object.entries(scope)){
    const b=document.createElement('button'),name=document.createElement('span'),count=document.createElement('strong');
    b.type='button';b.dataset.commandStage=key;name.textContent=label;count.textContent='0';
    b.append(name,count);b.setAttribute('aria-pressed',String(key===filter));
    b.onclick=()=>{filter=key;queue()};
    filterRoot.append(b);controls.set(key,{b,count});
  }
  function isOperator(){return user?.role==='operator'}
  function surface(){
    if(isOperator())document.body.dataset.mdnSurface='command';
    else delete document.body.dataset.mdnSurface;
    for(const id of ['command-filter','command-summary','command-context'])$(id).hidden=!isOperator();
    $('command-history-label').hidden=!isOperator()||!order?.history?.length;
    if(!isOperator()){filter='all';summary.textContent='';empty.hidden=true;controls.forEach(({count})=>count.textContent='0')}
  }
  function decorate(){
    if(!isOperator())return;
    const available=new Map(rows.map(r=>[r.id,r]));
    const counts=Object.fromEntries(Object.keys(scope).map(k=>[k,0]));
    counts.all=rows.length;
    for(const r of rows)if(Object.hasOwn(statuses,r.status))counts[r.status]++;
    for(const [key,{b,count}] of controls){
      count.textContent=String(counts[key]);b.setAttribute('aria-pressed',String(key===filter));
    }
    let shown=0;
    for(const button of $('queue').querySelectorAll('button[data-id]')){
      const r=available.get(button.dataset.id);if(!r)continue;
      button.hidden=filter!=='all'&&r.status!==filter;
      if(!button.hidden)shown++;
      const name=document.createElement('strong'),meta=document.createElement('span');
      name.textContent=r.name||r.id.slice(-8);
      meta.textContent=(statuses[r.status]||r.status)+' · '+r.id.slice(-8);
      button.replaceChildren(name,meta);
      button.setAttribute('aria-label',(r.name||r.id.slice(-8))+' · '+(statuses[r.status]||r.status));
    }
    summary.textContent='Показано '+shown+' из '+rows.length+' доступных заказов (до 200)';
    empty.hidden=shown!==0;
    $('command-context').textContent=order?'Рабочее пространство · '+(statuses[order.status]||order.status):'Рабочее пространство · выберите заказ';
    $('command-history-label').hidden=!order?.history?.length;
  }
  queue=function(){originalQueue();decorate()};
  signedIn=function(u){originalSignedIn(u);filter='all';surface();decorate()};
  render=function(){originalRender();decorate()};
  // The original search input was bound before this layer loaded.
  $('search').oninput=queue;
  surface();queue();
})();


// Perfection 003: operator-only presentation. Preserve all original actions and handlers.
(()=>{
 const canvas=$('canvas'),panel=$('live-panel'),marker=document.createComment('Original release panel location');
 panel.before(marker);
 const jump=document.createElement('button'),back=document.createElement('button');
 jump.id='perfection-canvas-jump';jump.type='button';jump.textContent='К рабочему холсту';jump.hidden=true;
 back.id='perfection-queue-jump';back.type='button';back.textContent='К очереди заказов';back.hidden=true;
 $('queue').after(jump);$('command-context').before(back);
 jump.onclick=()=>{if(jump.hidden||canvas.hidden)return;canvas.scrollIntoView({block:'start'});canvas.focus({preventScroll:true})};
 back.onclick=()=>{if(back.hidden)return;$('search').focus();$('search').scrollIntoView({block:'center'})};
 const prevRender=render,prevQueue=queue,prevSignedIn=signedIn;
 function sync(){
  const operator=user?.role==='operator';
  const active=operator&&order?.status==='in_work'&&order.operatorAssigned&&!canvas.hidden;
  if(operator&&order&&!order.incoming)$('title').textContent='Заказ · '+order.id.slice(-8);
  jump.hidden=!active;back.hidden=!active;
  if(active){if(canvas.nextElementSibling!==panel)canvas.after(panel)}
  else if(marker.nextSibling!==panel)marker.after(panel);
 }
 render=function(){prevRender();sync()};
 queue=function(){prevQueue();sync()};
 signedIn=function(u){prevSignedIn(u);sync()};
 $('search').oninput=queue;
 sync();
})();
