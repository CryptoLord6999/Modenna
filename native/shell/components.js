/* Modenna Native Components: reusable controls, panels and accessible command dialog.
   The caller owns all state. No network, persistence, framework or additional dependency. */
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
export function action(label,fn,{kind='secondary',id,pressed}={}){
 const b=node('button','mdn-button mdn-button--'+kind,label);b.type='button';
 if(id)b.id=id;if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));
 b.addEventListener('click',fn);return b;
}
export function status(label){const s=node('span','mdn-state',label);return s}
export function commandDialog({commands,opener}){
 const dialog=node('dialog','mdn-command-dialog');dialog.id='native-command';dialog.setAttribute('aria-labelledby','native-command-title');
 const head=node('header','mdn-command-header'),title=node('h2','', 'Быстрые действия');title.id='native-command-title';
 const close=action('Закрыть',()=>dismiss(),{kind:'quiet',id:'native-command-close'});head.append(title,close);
 const label=node('label','mdn-command-field','Найти действие или заказ'),input=node('input');input.type='search';input.id='native-command-search';input.placeholder='Например, студия';input.autocomplete='off';label.append(input);
 const list=node('div','mdn-command-results');list.id='native-command-results';
 const count=node('p','mdn-command-count');count.setAttribute('role','status');
 const help=node('p','mdn-command-help','↑ ↓ — выбор · Enter — открыть · Esc — закрыть');
 dialog.append(head,label,count,list,help);document.body.append(dialog);
 let origin=null;
 function dismiss({restore=true}={}){if(!dialog.open)return;dialog.close();if(restore&&origin?.isConnected)origin.focus({preventScroll:true});origin=null;}
 function refresh(){
  const q=input.value.trim().toLocaleLowerCase('ru'),items=commands().filter(c=>(c.label+' '+c.hint).toLocaleLowerCase('ru').includes(q));
  list.replaceChildren(...items.map(c=>{
   const b=action('',()=>{dismiss({restore:false});c.run();},{kind:'command'});b.dataset.command=c.key;
   b.append(node('strong','',c.label),node('small','',c.hint));return b;
  }));
  count.textContent=items.length?'Доступно действий: '+items.length:'Ничего не найдено';
 }
 function open(from=document.activeElement){if(dialog.open)return;origin=from;input.value='';refresh();dialog.showModal();input.focus();}
 opener.addEventListener('click',()=>open(opener));
 input.addEventListener('input',refresh);
 dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}});
 dialog.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  // WebKit search inputs may consume the native dialog cancel gesture.
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss();return;}
  const buttons=[...list.querySelectorAll('button')];if(!buttons.length)return;
  const i=buttons.indexOf(document.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   if(document.activeElement!==input&&i<0)return;
   e.preventDefault();buttons[i<0?(e.key==='ArrowDown'?0:buttons.length-1):(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();
  }else if(e.key==='Enter'&&document.activeElement===input){e.preventDefault();buttons[0].click()}
 });
 document.addEventListener('keydown',e=>{if(!e.isComposing&&(e.metaKey||e.ctrlKey)&&!e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();if(dialog.open)dismiss();else open()}});
 return {dialog,refresh:()=>{if(dialog.open)refresh()}};
}
export function installComponents({orders,active,changed,navigate,openStudio}){
 const $=id=>document.getElementById(id);
 const opener=action('Команды',()=>{},{kind:'quiet',id:'native-command-open'});opener.setAttribute('aria-haspopup','dialog');opener.setAttribute('aria-keyshortcuts','Control+K Meta+K');opener.setAttribute('aria-controls','native-command');
 $('motion-toggle').before(opener);
 const inspector=document.querySelector('.inspector'),context=node('div','mdn-context');
 const state=status('Исходные данные');state.id='native-draft-state';
 const contextLabel=node('span','mdn-context-label','Текущий заказ');
 const id=node('strong','mdn-order-id');id.id='native-order-id';
 const meta=node('div','mdn-context-meta');meta.append(contextLabel,id,state);
 const actions=node('div','mdn-context-actions');
 const edit=action('К полям',()=>navigate('studio','name'),{kind:'quiet',id:'native-edit-fields'});
 const queue=action('К очереди',()=>navigate('production','search'),{kind:'quiet',id:'native-queue-action'});
 actions.append(edit,queue);context.append(meta,actions);
 inspector.querySelector('h2').after(context);
 for(const e of document.querySelectorAll('.paper,.feature,.inspector,.queue'))e.classList.add('mdn-panel');
 for(const e of document.querySelectorAll('.format'))e.classList.add('mdn-card');
 for(const e of document.querySelectorAll('.inspector input,.inspector select,.search input'))e.classList.add('mdn-field');
 const workspaces=[['overview','Обзор'],['production','Заказы'],['studio','Студия'],['gallery','Галерея'],['executive','Управление']];
 const palette=commandDialog({opener,commands:()=>[
  ...workspaces.map(([key,label])=>({key,label:'Открыть '+label.toLocaleLowerCase('ru'),hint:'Рабочее пространство',run:()=>navigate(key)})),
  {key:'search',label:'Найти заказ',hint:'Поиск в очереди',run:()=>navigate('production','search')},
  {key:'edit',label:'Редактировать имя',hint:'Свойства текущего черновика',run:()=>navigate('studio','name')},
  ...orders.map(o=>({key:o.id,label:o.name||'Без имени',hint:o.id+' · Демонстрационный заказ',run:()=>openStudio(o.id)}))
 ]});
 return {refresh(){
  const o=active();id.textContent=o.id;state.textContent=changed(o)?'Изменён':'Исходный';state.dataset.state=changed(o)?'changed':'original';
  for(const e of document.querySelectorAll('.order'))e.classList.add('mdn-card');
  palette.refresh();
 }};
}
