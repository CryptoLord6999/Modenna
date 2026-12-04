// Isolated shell state, no network writes, persistence, real orders or publication.
import {createMotion} from './motion.js';
const $=id=>document.getElementById(id);
const formats=[['contact','Контактный лист'],['original','Изначальная'],['poster','Афиша'],['winter','Зимний свет'],['light','Линия света'],['one','Три контакта']];
const originals=[
 {id:'DEMO-001',name:'Анна Орлова',role:'Архитектор',format:'contact'},
 {id:'DEMO-002',name:'Лев Соколов',role:'Фотограф',format:'poster'},
 {id:'DEMO-003',name:'Мария Волкова',role:'Дизайнер',format:'one'}
];
const orders=originals.map(x=>({...x}));let selected=orders[0].id,current='';
const active=()=>orders.find(x=>x.id===selected);
const changed=x=>{const initial=originals.find(o=>o.id===x.id);return ['name','role','format'].some(k=>x[k]!==initial[k])};
const motion=createMotion($('motion-toggle'),$('engine'));
const media=matchMedia('(max-width:760px)');
function syncQueue(){ $('studio-queue').open=!media.matches; }
syncQueue();media.addEventListener('change',syncQueue);
function openStudio(id){selected=id;render();if(location.hash==='#studio'){ $('studio-queue').open=!media.matches;document.querySelector('[data-workspace=studio] h1').focus({preventScroll:true});}else location.hash='studio';}
function orderButton(x){
 const b=document.createElement('button');b.type='button';b.className='order';b.dataset.id=x.id;b.setAttribute('aria-pressed',String(x.id===selected));
 const label=document.createElement('span'),name=document.createElement('strong'),meta=document.createElement('small'),arrow=document.createElement('span');
 name.textContent=x.name||'Без имени';meta.textContent=x.id+' · '+formats.find(f=>f[0]===x.format)[1];arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
 label.append(name,meta);b.append(label,arrow);b.onclick=()=>openStudio(x.id);return b;
}
function renderLists(){
 const q=$('search').value.trim().toLocaleLowerCase('ru');const list=orders.filter(x=>(x.name+' '+x.id).toLocaleLowerCase('ru').includes(q));
 $('production-list').replaceChildren(...list.map(orderButton));$('studio-list').replaceChildren(...orders.map(orderButton));$('empty').hidden=!!list.length;
}
for(const [id,title] of formats){const option=document.createElement('option');option.value=id;option.textContent=title;$('format').append(option);
 const b=document.createElement('button');b.type='button';b.className='format';b.dataset.format=id;const num=document.createElement('span'),label=document.createElement('strong');num.className='num';num.textContent=String(formats.findIndex(f=>f[0]===id)+1).padStart(2,'0');label.textContent=title;b.append(num,label);b.onclick=()=>{active().format=id;openStudio(selected)};$('formats').append(b);
}
function render({fields=true,lists=true}={}){
 const x=active();$('overview-name').textContent=x.name||'Без имени';$('overview-format').textContent=formats.find(f=>f[0]===x.format)[1];
 $('active-order').textContent=x.id+' · '+(x.name||'Без имени');
 $('card-name').textContent=x.name||'Ваше имя';$('card-role').textContent=x.role||'Профессия';
 $('initials').textContent=x.name.trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]||'').join('').toUpperCase()||'M';
 $('sample-card').dataset.format=x.format;
 if(fields){for(const k of ['name','role','format'])$(k).value=x[k];}
 $('draft-status').textContent=changed(x)?'Черновик изменён · только в памяти':'Исходные данные · только в памяти';
 $('edited').textContent=String(orders.filter(changed).length);
 for(const b of $('formats').children)b.setAttribute('aria-pressed',String(b.dataset.format===x.format));
 if(lists)renderLists();
}
for(const k of ['name','role','format'])$(k).addEventListener('input',()=>{active()[k]=$(k).value;render({fields:false});});
$('search').addEventListener('input',renderLists);
$('resume').onclick=()=>openStudio(selected);
$('reset').onclick=()=>{Object.assign(active(),originals.find(x=>x.id===selected));render();};
const panels=[...document.querySelectorAll('[data-workspace]')];
function route({initial=false}={}){
 let next=location.hash.slice(1);if(!panels.some(p=>p.dataset.workspace===next))next='overview';
 if(next===current)return;
 current=next;const panel=panels.find(p=>p.dataset.workspace===next);
 for(const p of panels)p.hidden=p!==panel;
 for(const a of document.querySelectorAll('.dock a')){if(a.hash==='#'+next)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 if(next==='studio')syncQueue();
 render();if(!initial){window.scrollTo(0,0);panel.querySelector('h1').focus({preventScroll:true});motion.enter(panel);}
}
window.addEventListener('hashchange',()=>route());route({initial:true});


// Native 002: component layer delegates to the original workspace state.
import {installComponents} from './components.js';
function navigate(key,focusId){
 const focus=()=>{if(current!==key)return;const target=focusId?$(focusId):document.querySelector('[data-workspace="'+key+'"] h1');target?.focus({preventScroll:!focusId});};
 if(current===key){focus();return;}
 window.addEventListener('hashchange',focus,{once:true});location.hash=key;
}
const components=installComponents({orders,active,changed,navigate,openStudio});
const beforeComponents=render;
render=function(options){beforeComponents(options);components.refresh()};
const beforeComponentLists=renderLists;
renderLists=function(){beforeComponentLists();for(const e of document.querySelectorAll('.order'))e.classList.add('mdn-card')};
$('search').addEventListener('input',()=>{for(const e of document.querySelectorAll('.order'))e.classList.add('mdn-card')});
components.refresh();


// Native 003: real renderer preview delegates to the existing draft and navigation.
import {installExperience} from './experience.js';
const experience=installExperience({active,current:()=>current,focusField:k=>navigate('studio',k)});
const beforeExperience=render;
render=function(options){beforeExperience(options);experience.refresh()};
experience.refresh();

// Native 004: derive executive and client views from the existing draft state.
import {installIntelligence} from './intelligence.js';
const intelligence=installIntelligence({orders,active,changed,formats,navigate,openStudio});
const beforeIntelligence=render;
render=function(options){beforeIntelligence(options);intelligence.refresh()};
