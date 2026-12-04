/* Same original renderer and history; authoring aids operate on existing state. */
(()=>{
 const $=id=>document.getElementById(id);
 const nav=$('atelier-nav'),thumb=$('atelier-portrait'),detail=$('atelier-photo-detail'),feedback=$('atelier-feedback');
 const initialPhoto=portrait;
 let cropping=false;
 function focus(id){
   const el=$(id);if(!el||el.hidden)return;
   el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
   el.focus({preventScroll:true});
 }
 nav.addEventListener('click',e=>{
   const action=e.target.closest('button[data-atelier-target]')?.dataset.atelierTarget;
   if(action==='canvas'){$('preview').scrollIntoView({block:'start'});if($('u-edit').getAttribute('aria-pressed')!=='true')$('u-edit').click();$('u-edit').focus({preventScroll:true})}
   else if(action==='objects'){if(!$('catalog').hidden){$('catalog').open=true;focus('atelier-catalog-summary')}}
   else if(action==='formats')$('templates').querySelector('[aria-pressed=true]')?.focus();
   else if(action==='profile')focus('name');
 });
 function sync(){
   if(thumb.getAttribute('src')!==portrait)thumb.src=portrait;
   $('atelier-summary').textContent=labels[selected]+' · '+($('name').value.trim()||'Без имени');
   $('atelier-objects-nav').disabled=selected==='one';
   $('atelier-restore-photo').disabled=portrait===initialPhoto||Boolean(busy)||cropping;
   for(const b of $('atelier-crop').querySelectorAll('[data-crop]'))b.disabled=Boolean(busy)||cropping;
 }
 thumb.addEventListener('load',()=>{detail.textContent=thumb.naturalWidth+' × '+thumb.naturalHeight+' px'});
 thumb.addEventListener('error',()=>{detail.textContent='Фото не загружено'});
 // A deliberate destructive crop changes only the existing portrait field.
 // Original history is retained; no new persisted schema or publication mutation.
 async function crop(ratio){
   if(busy||cropping)return;
   cropping=true;busy++;sync();feedback.textContent='';
   const source=portrait;
   try{
     const img=new Image();img.src=source;await img.decode();
     if(portrait!==source||busy!==1)return;
     const w=img.naturalWidth,h=img.naturalHeight;
     const cw=Math.min(w,h*ratio),ch=cw/ratio;
     const scale=Math.min(1,1200/Math.max(cw,ch)),canvas=document.createElement('canvas');
     canvas.width=Math.max(1,Math.round(cw*scale));canvas.height=Math.max(1,Math.round(ch*scale));
     const ctx=canvas.getContext('2d');ctx.fillStyle='#eee';ctx.fillRect(0,0,canvas.width,canvas.height);
     ctx.drawImage(img,(w-cw)/2,(h-ch)/2,cw,ch,0,0,canvas.width,canvas.height);
     const next=canvas.toDataURL('image/jpeg',.88);
     if(!next.startsWith('data:image/jpeg;base64,')||next.length>3500000)throw Error('Фото слишком большое');
     portrait=next;feedback.textContent='Кадр изменён. Отменить можно через историю.';
   }catch(e){feedback.textContent='Не удалось кадрировать фото.'}
   finally{busy--;cropping=false;if(portrait!==source)refresh();sync()}
 }
 $('atelier-crop').addEventListener('click',e=>{const b=e.target.closest('button[data-crop]');if(b)crop(Number(b.dataset.crop))});
 $('atelier-restore-photo').onclick=()=>{if(busy||cropping)return;portrait=initialPhoto;$('portrait').value='';refresh();sync();feedback.textContent='Восстановлен портрет на момент открытия заказа.'};
 const observer=new MutationObserver(sync);
 for(const id of ['current','status','u-save','templates'])observer.observe($(id),{childList:true,subtree:true,characterData:true});
 document.addEventListener('input',sync);
 $('portrait').addEventListener('change',()=>queueMicrotask(sync));
 sync();
})();


// Align studio identity with the outer factory; no card content mutation.
document.querySelector('body[data-mdn-surface="atelier"] header strong').textContent='modenna.';
document.querySelector('body[data-mdn-surface="atelier"] header span').textContent='Студия';
