/* Existing guest handler remains the authoritative transport and idempotency layer. */
(()=>{
  const form=by('order-form'),submit=by('submit-order'),originalSubmit=form.onsubmit;
  const keys=['name','role','phone','telegram','instagram'];
  const labels={name:'Укажите имя',role:'Укажите профессию',phone:'Проверьте телефон: 7–15 цифр',telegram:'Проверьте имя Telegram',instagram:'Проверьте имя Instagram'};
  let sending=false,attempted=false,acceptedFingerprint=null,acceptedId=null;
  function invalid(key){
    const value=by(key).value.trim();
    if(key==='name'||key==='role')return !value;
    try{contact(value,key);return false}catch{return true}
  }
  function mark(key,visible){
    const field=by(key),error=by('smart-error-'+key),bad=visible&&invalid(key);
    field.setAttribute('aria-invalid',String(bad));error.hidden=!bad;
  }
  function sync(){
    const profile=!invalid('name')&&!invalid('role');
    const contacts=['phone','telegram','instagram'].filter(k=>by(k).value.trim());
    const contactOK=contacts.every(k=>!invalid(k));
    by('smart-review-format').textContent=meta[selected][0];
    by('smart-review-profile').textContent=profile?by('name').value.trim()+' · '+by('role').value.trim():'Имя и профессия не указаны';
    by('smart-review-profile').dataset.valid=String(profile);
    by('smart-review-photo').textContent=customPhoto?'Ваш портрет':'Демонстрационное фото';
    by('smart-review-contacts').textContent=contactOK?(contacts.length?contacts.length+' из 3':'Не указаны (необязательно)'):'Проверьте контакты';
    by('smart-review-contacts').dataset.valid=String(contactOK);
    by('smart-step-format').dataset.complete='true';
    by('smart-step-fit').dataset.complete=String(profile);
    const step=profile?'order':'fit';
    document.querySelectorAll('.smart-path a').forEach(a=>a.removeAttribute('aria-current'));
    by('smart-step-'+step).setAttribute('aria-current','step');
    if(attempted)keys.forEach(k=>mark(k,true));
  }
  for(const key of keys){
    const field=by(key),error=document.createElement('span');
    error.className='smart-error';error.id='smart-error-'+key;error.textContent=labels[key];error.hidden=true;
    field.insertAdjacentElement('afterend',error);
    const description=field.getAttribute('aria-describedby');
    field.setAttribute('aria-describedby',[description,error.id].filter(Boolean).join(' '));
    field.addEventListener('input',sync);
    field.addEventListener('blur',()=>mark(key,Boolean(field.value.trim())||attempted));
  }
  by('smart-step-fit').addEventListener('click',()=>{by('fitting').open=true});
  by('smart-step-order').addEventListener('click',e=>{
    if(invalid('name')||invalid('role')){
      e.preventDefault();by('fitting').open=true;by(invalid('name')?'name':'role').focus();
    }
  });
  const observer=new MutationObserver(sync);
  observer.observe(by('chosen'),{childList:true,characterData:true,subtree:true});
  observer.observe(by('fit-status'),{childList:true,characterData:true,subtree:true});
  const lock=()=>[...document.querySelectorAll('#templates button,#fitting input,#fitting button,#mobile-format,#order-form input,#order-form textarea')].map(e=>[e,e.disabled]);
  form.onsubmit=async e=>{
    e.preventDefault();
    if(sending||busy||submit.disabled)return;
    attempted=true;sync();
    const bad=keys.find(invalid);
    if(bad){
      if(bad==='name'||bad==='role')by('fitting').open=true;
      by('order-status').textContent=labels[bad];
      by(bad).focus();return;
    }
    const fingerprint=JSON.stringify(brief());
    if(fingerprint===acceptedFingerprint&&acceptedId===lastReceipt?.id){
      by('order-status').textContent='Заявка принята ранее. Повторная отправка не требуется.';
      return;
    }
    sending=true;
    const locked=lock(),label=submit.textContent;
    locked.forEach(([node])=>{node.disabled=true});
    form.setAttribute('aria-busy','true');submit.textContent='Отправляем…';
    by('order-status').textContent='Отправляем заявку…';
    try{
      await originalSubmit.call(form,e);
      if(by('order-status').textContent.startsWith('Заявка принята')&&lastReceipt){
        acceptedFingerprint=fingerprint;acceptedId=lastReceipt.id;
      }
    }finally{
      locked.forEach(([node,wasDisabled])=>{node.disabled=wasDisabled});
      sending=false;form.removeAttribute('aria-busy');submit.textContent=label;sync();
    }
  };
  sync();
})();

// Perfection 002: editorial descriptions only; original format names, keys and renderer stay intact.
(()=>{
 const descriptions={
  contact:'Контакты на первом плане · деловая подача',
  original:'Личная история · портрет и проекты',
  poster:'Афишная типографика · выразительный акцент',
  winter:'Светлая графика · спокойная подача',
  light:'Кинематографичная композиция · свет и тень',
  one:'Один экран · звонок, Telegram и Instagram'
 };
 for(const button of document.querySelectorAll('#templates button[data-id]')){
   const detail=button.querySelector('small');
   if(detail&&Object.hasOwn(descriptions,button.dataset.id))detail.textContent=descriptions[button.dataset.id];
 }
})();
