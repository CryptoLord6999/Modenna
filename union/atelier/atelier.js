// Contextual shortcuts delegate to the original editor. No independent draft or write transport.
(()=>{
 const get=id=>document.getElementById(id);
 const edit=get('u-edit'),tools=get('union-tools'),format=get('templates'),catalog=get('catalog');
 function sync(){
  const buttons=[...format.querySelectorAll('button[data-id]')];
  const index=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
  get('union-format-index').textContent=index<0?'—':String(index+1).padStart(2,'0')+' / '+String(buttons.length).padStart(2,'0');
  const enabled=edit.getAttribute('aria-pressed')==='true';
  get('union-edit').setAttribute('aria-pressed',String(enabled));
  get('union-edit-state').textContent=enabled?'Правка на холсте':'Режим просмотра';
  get('union-edit').disabled=edit.disabled;
  get('union-objects').disabled=catalog.hidden||get('atelier-objects-nav').disabled;
  get('union-photo').disabled=get('portrait').disabled;
 }
 function focus(id){const el=get(id);if(!el||el.disabled)return;el.scrollIntoView({block:'center',behavior:'auto'});el.focus({preventScroll:true})}
 get('union-edit').onclick=()=>{if(!edit.disabled)edit.click();sync()};
 get('union-profile').onclick=()=>focus('name');
 get('union-photo').onclick=()=>focus('portrait');
 get('union-objects').onclick=()=>{if(!catalog.hidden)get('atelier-objects-nav').click()};
 get('union-formats').onclick=()=>{const b=format.querySelector('[aria-pressed=true]');if(b){b.scrollIntoView({block:'center',behavior:'auto'});b.focus({preventScroll:true})}};
 const observer=new MutationObserver(sync);
 observer.observe(format,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 observer.observe(edit,{attributes:true,attributeFilter:['aria-pressed','disabled']});
 observer.observe(catalog,{attributes:true,attributeFilter:['hidden']});
 observer.observe(get('atelier-objects-nav'),{attributes:true,attributeFilter:['disabled']});
 observer.observe(get('portrait'),{attributes:true,attributeFilter:['disabled']});
 // Synchronize the thumbnail from the authoritative portrait on every completed refresh.
 // Uploads can finish without a distinct observed status mutation.
 const previousRefresh=refresh;
 refresh=function(...args){
  const result=previousRefresh.apply(this,args);
  const thumb=get('atelier-portrait');
  if(thumb.getAttribute('src')!==portrait)thumb.src=portrait;
  return result;
 };
 sync();
})();
