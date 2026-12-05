// Reuse existing select and change handler; no second source of selection or submission state.
(()=>{
 const get=id=>document.getElementById(id);
 const picker=get('mobile-format'),form=get('order-form'),prev=get('union-prev'),next=get('union-next'),position=get('union-position');
 function sync(){
  const index=picker.selectedIndex,n=picker.options.length,locked=picker.disabled||form.getAttribute('aria-busy')==='true';
  const label=n&&index>=0?String(index+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'):'—';
  if(position.textContent!==label)position.textContent=label;
  prev.disabled=next.disabled=locked||n<2||index<0;
 }
 function step(delta){
  if(picker.disabled||form.getAttribute('aria-busy')==='true'||picker.options.length<2)return;
  picker.selectedIndex=(picker.selectedIndex+delta+picker.options.length)%picker.options.length;
  picker.dispatchEvent(new Event('change',{bubbles:true}));sync();
 }
 prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
 get('union-personalize').addEventListener('click',()=>{get('fitting').open=true});
 const observer=new MutationObserver(sync);
 observer.observe(get('current'),{childList:true,subtree:true,characterData:true});
 observer.observe(picker,{attributes:true,attributeFilter:['disabled']});
 observer.observe(form,{attributes:true,attributeFilter:['aria-busy']});
 picker.addEventListener('change',sync);sync();
})();
