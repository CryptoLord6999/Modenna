'use strict';
const by=(id)=>document.getElementById(id);
const deck=by('deck'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const listings={
 flat:[{title:'Квартира у парка',photos:[['living.webp','Светлая гостиная']]}],
 house:[{title:'Дом у озера',photos:[['house.webp','Фасад дома']]}]
};
listings.flat.push({title:'Демо: квартира у реки',demo:true,photos:[['living.webp','Светлая гостиная'],['bedroom.webp','Спальня']]},{title:'Демо: лофт',demo:true,photos:[['loft.webp','Лофт с терракотовой стеной']]});
listings.house.push({title:'Демо: дом в лесу',demo:true,photos:[['house.webp','Фасад дома в лесу'],['house-living.webp','Гостиная'],['terrace.webp','Терраса']]},{title:'Демо: дом с террасой',demo:true,photos:[['terrace.webp','Терраса с видом на озеро']]});
const positions={flat:0,house:0}, items=by('items');
function indexInSection(){return Math.max(0,Math.min(listings[kind].length-1,Math.round(items.scrollTop/Math.max(1,items.clientHeight))));}
function status(){by('catalog-step').hidden=!listings[kind].length;}
function indexTo(i,animate=false){
 const target=items.children[i];
 if(target)items.scrollTo({top:i*items.clientHeight,behavior:animate&&!reduce.matches?'smooth':'instant'});
 status();
}
items.addEventListener('scroll',status,{passive:true});

let current='cover', kind='flat', busy=false, active=null, picture=0, trigger, listOffset=0, drag=null, clickUntil=0, ghost=null, resetTimer=0, serial=0;
function clearPeek(){
 if(ghost){ghost.hidden=true;ghost.inert=false;ghost.removeAttribute('aria-hidden');ghost.classList.remove('under','settling');ghost.style.removeProperty('--peek-x');ghost.style.removeProperty('--peek-scale');ghost=null;}
 by(current).classList.remove('front');
}
function peek(dir,ratio){
 const next=current==='cover'&&dir>0?'atlas':current==='atlas'&&dir<0?'cover':null;
 if(!next){clearPeek();return;}
 if(ghost&&ghost.id!==next)clearPeek();
 ghost=by(next);ghost.hidden=false;ghost.inert=true;ghost.setAttribute('aria-hidden','true');ghost.classList.add('under');
 const shift=(dir>0?1:-1)*30*(1-ratio);
 ghost.style.setProperty('--peek-x',shift+'px');ghost.style.setProperty('--peek-scale',.974+ratio*.026);
 by(current).classList.add('front');
}
function list(){
 by('items').replaceChildren();
 for(const object of listings[kind]){
  const el=document.createElement('button');el.className='card';el.type='button';
  const img=new Image();img.src=object.photos[0][0];img.alt='';img.draggable=false;
  el.setAttribute('aria-label',object.title);el.append(img);
  if(object.demo){const tag=document.createElement('span');tag.className='demo-tag';tag.textContent='Демо';el.append(tag);}
  el.onclick=()=>openObject(object,el);by('items').append(el);
 }
 if(!listings[kind].length){const msg=document.createElement('p');msg.className='empty';msg.textContent='Здесь пока нет объектов.';by('items').append(msg);}
}
const picker=by('picker'), pickerItems=by('picker-items');
let pickerButton=null;
function openPicker(button){
 if(busy||picker.open)return;
 pickerButton=button;pickerItems.replaceChildren();
 const selected=current==='object'?listings[kind].indexOf(active):indexInSection();
 listings[kind].forEach((item,i)=>{
  const row=document.createElement('button');row.type='button';row.className='picker-row';
  const img=new Image();img.src=item.photos[0][0];img.alt='';
  const copy=document.createElement('span');const title=document.createElement('strong');const name=item.title.replace(/^Демо: /,'');title.textContent=name.charAt(0).toUpperCase()+name.slice(1);copy.append(title);
  if(item.demo){const note=document.createElement('small');note.textContent='Демо';copy.append(note);}
  if(i===selected){row.setAttribute('aria-current','true');}
  const tick=document.createElement('span');tick.className='picker-tick';tick.setAttribute('aria-hidden','true');tick.textContent=i===selected?'✓':'';
  row.append(img,copy,tick);
  row.onclick=()=>{
   const rect=img.getBoundingClientRect(), src=img.currentSrc||img.src;
   pickerButton=null;picker.close();
   if(current==='object'&&i===selected){by('object-picker').focus({preventScroll:true});return;}
   indexTo(i);positions[kind]=i;
   openObject(item,items.children[i],{rect,src,offset:i*(items.clientHeight||deck.clientHeight)});
  };
  pickerItems.append(row);
 });
 picker.showModal();pickerItems.scrollTop=0;
 const r=button.getBoundingClientRect(), q=picker.getBoundingClientRect();
 const dx=r.left+r.width/2-q.left-q.width/2,dy=r.top+r.height/2-q.bottom+18;
 if(!reduce.matches&&picker.animate)picker.animate([
   {transform:'translate('+dx+'px,'+dy+'px) scale(.54,.18)',opacity:.28},
   {transform:'none',opacity:1}
 ],{duration:285,easing:'cubic-bezier(.16,.76,.26,1)'});
 picker.focus({preventScroll:true});
}
by('catalog-step').onclick=()=>openPicker(by('catalog-step'));
by('object-picker').onclick=()=>openPicker(by('object-picker'));
const sheetHandle=by('picker-close');
let sheetDrag=null, sheetMotion=null, sheetSuppressUntil=0;
function resetSheet(){
 if(sheetMotion){sheetMotion.cancel();sheetMotion=null;}
 picker.style.transform='';
}
function finishSheet(dismiss=false){
 const from=sheetDrag?.dy||0;
 sheetDrag=null;
 if(!dismiss&&!from){resetSheet();return;}
 if(reduce.matches||!picker.animate){resetSheet();if(dismiss)picker.close();return;}
 const end=dismiss?Math.max(picker.offsetHeight+36,from+30):0;
 const moving=picker.animate([
  {transform:'translate3d(0,'+from+'px,0)'},
  {transform:'translate3d(0,'+end+'px,0)'}
 ],{duration:dismiss?170:190,easing:'cubic-bezier(.16,.76,.26,1)',fill:'forwards'});
 sheetMotion=moving;
 moving.finished.then(()=>{if(sheetMotion===moving){if(dismiss)picker.close();else resetSheet();}},()=>{});
}
sheetHandle.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
 resetSheet();
 sheetDrag={id:e.pointerId,y:e.clientY,lastY:e.clientY,lastTime:performance.now(),dy:0};
 sheetHandle.setPointerCapture(e.pointerId);
});
sheetHandle.addEventListener('pointermove',e=>{
 if(sheetDrag?.id!==e.pointerId)return;
 sheetDrag.dy=Math.max(0,e.clientY-sheetDrag.y);
 const now=performance.now();
 if(now-sheetDrag.lastTime>=24){sheetDrag.lastY=e.clientY;sheetDrag.lastTime=now;}
 if(!reduce.matches)picker.style.transform='translate3d(0,'+sheetDrag.dy+'px,0)';
});
sheetHandle.addEventListener('pointerup',e=>{
 if(sheetDrag?.id!==e.pointerId)return;
 const dy=Math.max(sheetDrag.dy,e.clientY-sheetDrag.y);
 const speed=(e.clientY-sheetDrag.lastY)/Math.max(1,performance.now()-sheetDrag.lastTime);
 if(dy>8)sheetSuppressUntil=performance.now()+360;
 if(!dy){sheetDrag=null;return;}
 sheetDrag.dy=dy;finishSheet(dy>=54||(dy>=23&&speed>=.42));
});
sheetHandle.addEventListener('pointercancel',()=>finishSheet());
sheetHandle.addEventListener('lostpointercapture',()=>{if(sheetDrag)finishSheet();});
sheetHandle.onclick=e=>{if(e.detail!==0&&performance.now()<sheetSuppressUntil)return;finishSheet(true);};

picker.addEventListener('close',()=>{sheetDrag=null;resetSheet();pickerButton?.focus({preventScroll:true});pickerButton=null;});
picker.addEventListener('click',e=>{
 if(e.target!==picker)return;
 const r=picker.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)picker.close();
});
function openObject(item,anchor,origin){
 stopGallery();active=item;picture=0;trigger=anchor;listOffset=origin?.offset??items.scrollTop;
 by('object-title').textContent=item.title;by('demo-detail').hidden=!item.demo;document.querySelector('.object-copy a').hidden=!!item.demo;photo(0);
 const thumb=anchor.querySelector('img');
 const rect=origin?.rect??thumb.getBoundingClientRect();
 if(current!=='object')jump('object');else by('object-title').focus({preventScroll:true});
 fly(rect,by('photo').getBoundingClientRect(),origin?.src??(thumb.currentSrc||thumb.src));
}
let flight=null;
function fly(first,last,src){
 if(flight){flight.remove();flight=null;}
 if(reduce.matches||!Element.prototype.animate||!first.width||!last.width)return;
 const image=new Image();image.src=src;image.alt='';image.className='photo-flight';image.setAttribute('aria-hidden','true');
 document.body.append(image);flight=image;
 Object.assign(image.style,{left:last.left+'px',top:last.top+'px',width:last.width+'px',height:last.height+'px',transformOrigin:'top left'});
 const a=image.animate([{transform:'translate('+(first.left-last.left)+'px,'+(first.top-last.top)+'px) scale('+first.width/last.width+','+first.height/last.height+')',borderRadius:'13px'},{transform:'none',borderRadius:'0'}],{duration:300,easing:'cubic-bezier(.22,.72,.24,1)',fill:'both'});
 const remove=()=>{image.remove();if(flight===image)flight=null;};
 a.finished.then(remove,remove);
}
function closeObject(){
 if(current!=='object')return;
 stopGallery();const full=by('photo'),from=full.getBoundingClientRect(),src=full.currentSrc||full.src;
 jump('atlas');
 const thumb=trigger?.querySelector('img');
 if(thumb&&(thumb.currentSrc||thumb.src)===src)fly(from,thumb.getBoundingClientRect(),src);
}
function photo(step){
 if(!active)return;
 picture=Math.max(0,Math.min(active.photos.length-1,picture+step));
 [by('photo').src,by('photo').alt]=active.photos[picture];
 for(const neighbor of [picture-1,picture+1])if(active.photos[neighbor]){const preload=new Image();preload.src=active.photos[neighbor][0];}
 by('counter').textContent=(picture+1)+' / '+active.photos.length;by('counter').hidden=active.photos.length<2;by('pager').hidden=active.photos.length<2;
 by('prev').disabled=picture===0;by('next').disabled=picture===active.photos.length-1;
}
const gallery=by('photo-view'), adjacent=by('photo-adjacent'), mainPhoto=by('photo');
let galleryMotion=null;
function stopGallery(){
 if(galleryMotion){const g=galleryMotion;galleryMotion=null;g.forEach(a=>a.cancel());}
 mainPhoto.style.transform='';adjacent.style.transform='';adjacent.hidden=true;
}
function pullGallery(d,dx){
 if(reduce.matches)return;
 const step=dx<0?1:-1, next=active?.photos[picture+step], w=gallery.clientWidth;
 const movement=next?dx:dx*.22;d.galleryX=movement;
 if(next){
  if(adjacent.getAttribute('src')!==next[0])adjacent.src=next[0];
  adjacent.hidden=false;adjacent.style.transform='translate3d('+(movement+step*w)+'px,0,0)';
 }else adjacent.hidden=true;
 mainPhoto.style.transform='translate3d('+movement+'px,0,0)';
}
function settleGallery(d,step){
 const movement=d.galleryX||0,w=gallery.clientWidth;
 if(!movement||reduce.matches||!mainPhoto.animate){stopGallery();if(step)photo(step);return;}
 const transform=n=>'translate3d('+n+'px,0,0)';
 const options={duration:step?225:205,easing:'cubic-bezier(.16,.76,.28,1)',fill:'forwards'};
 const motion=[mainPhoto.animate([{transform:transform(movement)},{transform:transform(step?-step*w:0)}],options)];
 if(!adjacent.hidden){
  const n=movement<0?1:-1;
  motion.push(adjacent.animate([{transform:transform(movement+n*w)},{transform:transform(step?0:n*w)}],options));
 }
 galleryMotion=motion;
 motion[0].finished.then(()=>{if(galleryMotion===motion){if(step)photo(step);stopGallery();}},()=>{});
}
function jump(next,dir=0){
 const previous=by(current), chosen=by(next);if(next===current)return;
 const fromPeek=ghost===chosen;
 clearTimeout(resetTimer);clearPeek();serial++;
 previous.classList.remove('leaving','returning','arriving','front');previous.style.removeProperty('--drag');previous.style.removeProperty('--turn');previous.hidden=true;
 current=next;chosen.hidden=false;
 chosen.classList.remove('returning','leaving','arriving','front');
 if(!fromPeek&&!reduce.matches){chosen.style.setProperty('--enter',dir===0?'0px':dir>0?'26px':'-26px');chosen.classList.add('arriving');chosen.addEventListener('animationend',()=>chosen.classList.remove('arriving'),{once:true});}
 if(next==='atlas'){items.scrollTop=dir===0?listOffset:positions[kind]*items.clientHeight;status();}
 if(next==='atlas'&&dir===0&&trigger)trigger.focus({preventScroll:true});else by(next==='cover'?'name':next==='atlas'?'atlas-title':'object-title').focus({preventScroll:true});
 busy=false;
}
function maybeShift(dir){
 if(busy||current==='object')return;
 if(current==='atlas')positions[kind]=indexInSection();
 if((current==='cover'&&dir<0)||(current==='atlas'&&dir>0))return;
 const target=current==='cover'?'atlas':'cover';
 if(reduce.matches){jump(target,dir);return;}
 clearTimeout(resetTimer);busy=true;const ticket=++serial, el=by(current);
 if(!ghost)peek(dir,0);
 ghost.classList.add('settling');
 el.classList.remove('arriving','returning');el.classList.add('leaving');
 el.style.setProperty('--drag',(dir>0?'-':'')+(deck.clientWidth+45)+'px');el.style.setProperty('--turn',(dir>0?'-':'')+'6deg');
 const done=()=>{if(busy&&serial===ticket)jump(target,dir);};
 el.addEventListener('transitionend',e=>{if(e.target===el&&e.propertyName==='transform')done();},{once:true});setTimeout(done,315);
}
function cancel(){
 if(!drag)return;
 if(drag.photo){const d=drag;drag=null;settleGallery(d,0);return;}
 const el=by(current);el.classList.add('returning');el.style.removeProperty('--drag');el.style.removeProperty('--turn');drag=null;
 clearTimeout(resetTimer);resetTimer=setTimeout(()=>{if(!drag&&!busy)clearPeek();},330);
}
by('forward').onclick=()=>maybeShift(1);by('back').onclick=()=>maybeShift(-1);by('object-back').onclick=closeObject;by('prev').onclick=()=>{stopGallery();photo(-1);};by('next').onclick=()=>{stopGallery();photo(1);};
document.querySelectorAll('[data-kind]').forEach(btn=>btn.onclick=()=>{positions[kind]=indexInSection();kind=btn.dataset.kind;document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));list();indexTo(positions[kind]);});
deck.addEventListener('pointerdown',e=>{
 if(busy||picker.open||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0)||e.target.closest('button:not(.card),a'))return;
 const bounds=deck.getBoundingClientRect();if(e.clientX-bounds.left<23||bounds.right-e.clientX<23)return;
 clearTimeout(resetTimer);clearPeek();if(current==='object')stopGallery();drag={x:e.clientX,y:e.clientY,id:e.pointerId,locked:false,photo:current==='object'};
});
deck.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.locked&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){cancel();return;}
 if(!drag.locked&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.25){
  drag.locked=true;deck.setPointerCapture(e.pointerId);
  by(current).classList.remove('arriving','returning');
 }
 if(!drag.locked)return;
 if(drag.photo){pullGallery(drag,dx);return;}
 if(reduce.matches)return;
 const factor=((current==='cover'&&dx>0)||(current==='atlas'&&dx<0))?.27:1;
 if(factor===1)peek(dx<0?1:-1,Math.min(1,Math.abs(dx)/(deck.clientWidth*.55)));else clearPeek();
 by(current).style.setProperty('--drag',(dx*factor)+'px');
 by(current).style.setProperty('--turn',Math.max(-5,Math.min(5,dx*factor*.021))+'deg');
});
deck.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y;
 if(d.locked){clickUntil=performance.now()+240;}
 if(d.locked&&Math.abs(dx)>Math.max(52,deck.clientWidth*.17)&&Math.abs(dx)>Math.abs(dy)*1.25){
  if(d.photo){drag=null;const step=dx<0?1:-1;settleGallery(d,active?.photos[picture+step]?step:0);return;}
  if((current==='cover'&&dx<0)||(current==='atlas'&&dx>0)){drag=null;maybeShift(dx<0?1:-1);return;}
 }
 cancel();
});
deck.addEventListener('pointercancel',cancel);
deck.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<clickUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
deck.addEventListener('keydown',e=>{if(current==='atlas'&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();indexTo(Math.max(0,Math.min(listings[kind].length-1,indexInSection()+(e.key==='ArrowDown'?1:-1))),true);return;}if(!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return;e.preventDefault();
 if(current==='object'){if(e.key==='Escape')closeObject();else {stopGallery();photo(e.key==='ArrowRight'?1:-1);}}
 else if(e.key!=='Escape')maybeShift(e.key==='ArrowRight'?1:-1);
});
list();status();

let noticeTimer;
document.querySelectorAll('[data-demo-contact]').forEach(a=>a.addEventListener('click',e=>{
 e.preventDefault();const n=by('contact-demo');n.hidden=false;
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{n.hidden=true;},2200);
}));
