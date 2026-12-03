'use strict';
const byId = id => document.getElementById(id);
const working = byId('working');
const reference = document.querySelector('#reference iframe');
const inputs = {name: byId('name'), role: byId('role')};
const selectors = {name: '.cover h4', role: '.cover .cvRole'};
const labels = {name: 'Имя', role: 'Подпись'};
const storageKey = 'modenna.flow004.MDN-2484.text';
const draft = {name: specimen.name, role: specimen.role};
try {
  const saved = JSON.parse(sessionStorage.getItem(storageKey));
  for (const key of Object.keys(draft)) {
    if (typeof saved?.[key] === 'string' && saved[key].trim() && saved[key].length <= inputs[key].maxLength) draft[key] = saved[key];
  }
} catch {}
let editedFramePage = 0;

function syncFields() {
  for (const key of Object.keys(draft)) inputs[key].value = draft[key];
  byId('reset').disabled = Object.keys(draft).every(key => draft[key] === specimen[key]);
}
function activePage(frame) {
  return Number(frame.contentDocument?.querySelector('.dots .on')?.dataset.i || 0);
}
function showPage(frame, page) {
  if (activePage(frame) !== page) frame.contentDocument?.querySelector('.dots [data-i="'+page+'"]')?.click();
}
function renderDraft() {
  editedFramePage = activePage(working);
  working.srcdoc = MP074.standalone({...specimen,...draft});
}
function acceptText(key, value) {
  const text = value.trim() || draft[key];
  if (text === draft[key]) {syncFields();return false}
  draft[key] = text;
  storeAndRender();
  return true;
}
function storeAndRender() {
  syncFields();
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(draft));
    byId('feedback').textContent = 'Сохранено в этой вкладке';
  } catch {
    byId('feedback').textContent = 'Сохранено до обновления страницы';
  }
  renderDraft();
}
function inlineEditor(element, key) {
  element.tabIndex = 0;
  element.setAttribute('role','button');
  element.setAttribute('aria-label','Редактировать: '+labels[key]);
  element.style.cursor = 'text';
  function edit() {
    if (mobileMedia.matches) {setPanel(true,key);return;}
    if (element.querySelector('input')) return;
    const input = document.createElement('input');
    input.type = 'text';
    input.setAttribute('aria-label', labels[key]);
    input.value = draft[key];
    input.maxLength = inputs[key].maxLength;
    input.style.cssText = 'box-sizing:border-box;width:100%;min-width:0;background:#111a;color:inherit;font:inherit;letter-spacing:inherit;text-align:inherit;border:0;border-bottom:1px solid currentColor;padding:0';
    element.removeAttribute('role');
    element.removeAttribute('aria-label');
    element.replaceChildren(input);
    input.focus();
    let done = false;
    function finish(cancel, keyboard) {
      if (done) return;
      done = true;
      if (!cancel && keyboard) pendingFocus = key;
      const changed = !cancel && acceptText(key,input.value);
      if (changed) return;
      pendingFocus = null;
      element.textContent = draft[key];
      element.setAttribute('role','button');
      element.setAttribute('aria-label','Редактировать: '+labels[key]);
      if (keyboard) element.focus();
    }
    input.onblur = () => finish(false,false);
    input.onkeydown = e => {
      if (e.isComposing || !['Escape','Enter'].includes(e.key)) return;
      e.preventDefault(); e.stopPropagation(); finish(e.key==='Escape',true);
    };
  }
  element.onclick = edit;
  element.onkeydown = e => {
    if (e.target===element && [' ','Enter'].includes(e.key)) {e.preventDefault();edit()}
  };
}
let pendingFocus = null;
function attach(frame) {
  const doc = frame.contentDocument;
  const dots = doc.querySelector('.dots');
  if (!dots) return;
  const motion = doc.createElement('style');
  motion.textContent='@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}} .cover h4,.cover .cvRole{overflow-wrap:anywhere}';
  doc.head.append(motion);
  const other = frame===working ? reference : working;
  // Both are local showroom previews. Keep outbound actions inside the studio.
  doc.addEventListener('click', e => {
    if (e.target.closest('a[href],[data-book],[data-vcard],[data-chdemo]')) {
      e.preventDefault();e.stopImmediatePropagation();
      byId('feedback').textContent='Контактные действия доступны в выданной визитке';
    }
  },true);
  if (frame===working) {
    for (const key of Object.keys(selectors)) inlineEditor(doc.querySelector(selectors[key]),key);
    showPage(frame,editedFramePage);
    if (pendingFocus) {doc.querySelector(selectors[pendingFocus]).focus();pendingFocus=null}
  } else showPage(reference,activePage(working));
  new MutationObserver(() => {
    if (!byId('reference').hidden) showPage(other,activePage(frame));
    refreshDock();
  }).observe(dots,{subtree:true,attributes:true,attributeFilter:['aria-current']});
  refreshDock();
}
for (const frame of [working,reference]) frame.addEventListener('load',() => attach(frame));
function compare(enabled) {
  byId('reference').hidden = !enabled;
  byId('compare').setAttribute('aria-pressed',String(enabled));
  byId('solo').setAttribute('aria-pressed',String(!enabled));
  if (enabled && !reference.srcdoc) reference.srcdoc = MP074.standalone(specimen);
  else if (enabled) showPage(reference,activePage(working));
}
byId('compare').onclick = () => compare(true);
byId('solo').onclick = () => compare(false);
const mobileMedia = matchMedia('(max-width:700px)');
const desk = document.querySelector('.desk');
function activeFrame(){
  return mobileMedia.matches && desk.dataset.mobileView==='reference' ? reference : working;
}
function refreshDock(){
  const f=activeFrame(), count=f.contentDocument?.querySelectorAll('.dots button').length||0;
  const idx=activePage(f);
  byId('mobile-page').textContent=count ? (idx+1)+' / '+count : '…';
  byId('mobile-previous').disabled=idx<=0;
  byId('mobile-next').disabled=idx>=count-1;
}
function mobileView(isReference){
  desk.dataset.mobileView=isReference?'reference':'working';
  byId('mobile-reference').setAttribute('aria-pressed',String(isReference));
  byId('mobile-reference').textContent=isReference?'К макету':'Эталон';
  compare(isReference);
  refreshDock();
}
function setPanel(open,key){
  if (open && mobileMedia.matches && activeFrame()===reference) mobileView(false);
  byId('panel').hidden=!open;
  byId('tools').setAttribute('aria-expanded',String(open));
  byId('mobile-edit').setAttribute('aria-expanded',String(open));
  if(open&&key){
    const input=inputs[key];
    input.focus({preventScroll:true});
    input.scrollIntoView({block:'nearest'});
  }
}
function finishPanel(){
  const focused=document.activeElement;
  for(const [key,input] of Object.entries(inputs))if(input===focused)acceptText(key,input.value);
  setPanel(false);
  (mobileMedia.matches?byId('mobile-edit'):byId('tools')).focus({preventScroll:true});
}
byId('tools').onclick=()=>setPanel(byId('panel').hidden);
byId('mobile-edit').onclick=()=>byId('panel').hidden?setPanel(true):finishPanel();
byId('done').onclick=finishPanel;
byId('mobile-reference').onclick=()=>{if(!byId('panel').hidden)setPanel(false);mobileView(desk.dataset.mobileView!=='reference');};
for (const [id,delta] of [['mobile-previous',-1],['mobile-next',1]]){
  byId(id).onclick=()=>{const f=activeFrame();showPage(f,activePage(f)+delta);refreshDock();};
}
mobileMedia.addEventListener('change',()=>{if(mobileMedia.matches)mobileView(false);else refreshDock();});
if(window.visualViewport){
  function resizeKeyboard(){
    const focused=Object.values(inputs).includes(document.activeElement);
    const keyboard=mobileMedia.matches&&focused&&window.visualViewport.scale<1.1&&innerHeight-window.visualViewport.height>120;
    document.documentElement.dataset.keyboard=String(keyboard);
  }
  window.visualViewport.addEventListener('resize',resizeKeyboard);
  document.addEventListener('focusin',resizeKeyboard);
  document.addEventListener('focusout',()=>requestAnimationFrame(resizeKeyboard));
}
for (const [key,input] of Object.entries(inputs)) {
  input.addEventListener('input',() => {
    const field = working.contentDocument?.querySelector(selectors[key]);
    if (field) field.textContent = input.value || draft[key];
  });
  input.addEventListener('change',() => {
    if (!acceptText(key,input.value)) {
      const field = working.contentDocument?.querySelector(selectors[key]);
      if (field) field.textContent = draft[key];
    }
  });
  input.addEventListener('keydown',e => {
    if (e.isComposing) return;
    if (e.key==='Escape') {input.value=draft[key];input.dispatchEvent(new Event('input'))}
    if (e.key==='Escape'||e.key==='Enter') input.blur();
  });
}
byId('reset').onclick = () => {
  for (const key of Object.keys(draft)) draft[key]=specimen[key];
  storeAndRender();
};
syncFields();
renderDraft();
