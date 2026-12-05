/* Signature Release 001 — operator presentation only, no order mutations. */
(()=>{
 const get=id=>document.getElementById(id),aside=get('workspace').querySelector('aside');
 const media=matchMedia('(max-width:760px)');
 const prior={queue,render,signedIn};
 let fold=null,anchor=null,lastActive=null;
 function mount(){
  if(fold)return;
  const heading=aside.querySelector('h1');
  anchor=document.createComment('Original queue contents');
  const nodes=[...aside.childNodes].slice([...aside.childNodes].indexOf(heading)+1);
  heading.after(anchor);
  fold=document.createElement('details');fold.id='release-queue-fold';fold.open=true;
  const summary=document.createElement('summary');summary.id='release-queue-summary';summary.textContent='Очередь и фильтры';
  fold.append(summary,...nodes);anchor.after(fold);
 }
 function unmount(){
  if(!fold)return;
  anchor.replaceWith(...[...fold.childNodes].slice(1));fold.remove();fold=null;anchor=null;lastActive=null;
 }
 function sync(){
  const operator=user?.role==='operator';
  if(!operator){
   delete document.body.dataset.signatureRelease;
   delete document.body.dataset.releaseActive;
   if(document.body.dataset.mdnSurface==='command')delete document.body.dataset.mdnSurface;
   unmount();return;
  }
  // Existing-session bootstrap can bypass the original signedIn wrapper.
  // Reapply only the authorized operator's surface, not permissions.
  document.body.dataset.mdnSurface='command';
  document.body.dataset.signatureRelease='001';
  const active=order?.status==='in_work'&&order.operatorAssigned&&!get('canvas').hidden?order.id:null;
  if(active)document.body.dataset.releaseActive='true';else delete document.body.dataset.releaseActive;
  mount();
  const summary=get('release-queue-summary'),label='Очередь и фильтры · '+rows.length;
  if(summary.textContent!==label)summary.textContent=label;
  if(!media.matches||!active)fold.open=true;
  else if(active!==lastActive)fold.open=false;
  lastActive=active;
 }
 function showQueue(){if(fold)fold.open=true}
 // Original shortcuts still focus the original controls.
 for(const id of ['union-focus-queue','perfection-queue-jump'])get(id)?.addEventListener('click',showQueue,true);
 queue=function(){prior.queue();sync()};
 render=function(){prior.render();sync()};
 signedIn=function(u){prior.signedIn(u);sync()};
 get('search').oninput=queue;
 media.addEventListener('change',()=>{lastActive=null;sync()});
 sync();
})();
