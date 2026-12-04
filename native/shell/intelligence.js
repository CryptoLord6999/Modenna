import {summarize,clientSnapshot} from './intelligence-model.js';
import {action} from './components.js';
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
export function installIntelligence({orders,active,changed,formats,navigate,openStudio}){
 const executive=document.querySelector('[data-workspace=executive]');
 const overview=document.querySelector('[data-workspace=overview]');
 const report=node('section','intelligence-report');report.setAttribute('aria-labelledby','intelligence-title');
 const h=node('h2','', 'Состав производства');h.id='intelligence-title';
 const intro=node('p','intelligence-note','Текущий сеанс · учебные заказы, не выручка и не фактические этапы производства.');
 const breakdown=node('div','intelligence-breakdown');
 const count=node('strong','intelligence-count');count.id='intelligence-untouched';
 const summary=node('p','intelligence-note');summary.append(count,document.createTextNode(' без изменений'));
 const rows=formats.map(([key,label])=>{
  const row=node('div','intelligence-row');row.dataset.key=key;
  const title=node('span','',label),number=node('strong',''),bar=node('progress','');bar.max=orders.length||1;bar.value=0;bar.setAttribute('aria-label',label);
  row.append(title,number,bar);breakdown.append(row);return {key,number,bar};
 });
 const details=node('section','intelligence-queue');const heading=node('h2','','Черновики по заказам');const list=node('div','intelligence-list');list.id='intelligence-orders';details.append(heading,list);
 report.append(h,intro,summary,breakdown,details);
 executive.append(report);
 const client=node('section','intelligence-client paper');client.setAttribute('aria-labelledby','intelligence-client-title');
 const label=node('p','eyebrow','Клиентская примерка · демонстрация');
 const title=node('h2','','Ваша визитка');title.id='intelligence-client-title';
 const name=node('strong','intelligence-client-name');name.id='intelligence-client-name';
 const role=node('p','intelligence-note');role.id='intelligence-client-role';
 const format=node('p','intelligence-client-format');format.id='intelligence-client-format';
 const state=node('p','intelligence-note');state.id='intelligence-client-state';
 const next=node('p','intelligence-next');next.id='intelligence-client-next';
 const buttons=node('div','intelligence-actions');
 buttons.append(action('Продолжить примерку',()=>openStudio(active().id),{kind:'quiet',id:'intelligence-client-edit'}),action('Выбрать композицию',()=>navigate('gallery'),{kind:'quiet',id:'intelligence-client-gallery'}));
 const warning=node('p','intelligence-note','Вид выбранного учебного заказа. Не личный кабинет, не авторизация и не публикация.');
 client.append(label,title,name,role,format,state,next,buttons,warning);overview.append(client);
 const queueRows=new Map();
 for(const o of orders){
  const button=action('',()=>openStudio(o.id),{kind:'quiet'});button.dataset.order=o.id;
  const n=node('strong',''),meta=node('span','intelligence-note');button.append(n,meta);list.append(button);queueRows.set(o.id,{n,meta});
 }
 function refresh(){
  const m=summarize(orders,changed,formats),c=clientSnapshot(active(),changed,formats);
  count.textContent=String(m.untouched);
  for(const r of rows){const v=m.distribution.find(x=>x.key===r.key).count;r.number.textContent=String(v);r.bar.value=v;}
  for(const o of orders){const r=queueRows.get(o.id);r.n.textContent=o.name||'Без имени';r.meta.textContent=o.id+' · '+(changed(o)?'Изменён':'Исходный');}
  name.textContent=c.name;role.textContent=c.role;format.textContent=c.format;
  state.textContent=c.id+' · '+c.stage+' · '+(c.draftChanged?'Есть изменения':'Исходные данные');next.textContent=c.next;
 }
 refresh();return {refresh};
}
