import {readFile} from 'node:fs/promises';
import {releaseCommandAssets} from '../signature/assets.mjs';
import {renderClient} from '../../union/client/render.mjs';
import {renderUnionAtelier} from '../../union/atelier/render.mjs';
import {unionExecutiveAssets} from '../../union/executive/render.mjs';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function addStyle(page,id,css){
 if(page.includes('id="'+id+'"')||/<\/style/i.test(css)||page.split('</head>').length!==2)throw Error('Visual layer mismatch');
 return page.replace('</head>',()=>'<style id="'+id+'">'+css+'</style></head>');
}
export async function visualCommandAssets(){
 const [base,css,js]=await Promise.all([releaseCommandAssets(),read('./command.css'),read('./command.js')]);
 return {...base,css:base.css+'\n'+css,js:base.js+'\n'+js};
}
export async function visualClient(page){
 const base=await renderClient(page),cut=base.indexOf('<script');
 let head=base.slice(0,cut);
 const copy=[
  ['<p class="product-type">Цифровые визитки · Индивидуальный дизайн</p>',''],
  ['<h1>Ваше имя.<br><em>Ваша история.</em></h1>','<h1>Контакты и работы <br>в одной ссылке.</h1>'],
  ['Шесть авторских композиций. Примерьте свою цифровую визитку, добавьте имя и портрет, а затем передайте заявку в студию.','Цифровая визитка с вашим фото. Клиент сразу видит, чем вы занимаетесь и как с вами связаться.'],
  ['id="union-personalize" href="#fitting">Мои данные','id="union-personalize" href="#fitting">Примерить свою']
 ];
 for(const [from,to] of copy){
  if(head.split(from).length!==2)throw Error('Client showroom anchor mismatch');
  head=head.replace(from,()=>to);
 }
 const start=head.indexOf('<ol class="smart-path"');
 const end=head.indexOf('</div></div></div>',start);
 const order='<section class="order" id="order">';
 if(start<0||end<0||head.split(order).length!==2)throw Error('Client content anchor mismatch');
 const links=head.slice(start,end+12)
   .replace('Выбор визитки','Выберите формат').replace('Ваши данные','Добавьте имя и фото').replace('>Заявка<','>Отправьте заявку<');
 head=head.slice(0,start)+head.slice(end+12);
 head=head.replace(order,()=>'<section class="sales-details" aria-label="Форматы и примерка">'+
   '<section class="sales-value"><h2>Покажите ровно то, что нужно клиенту</h2><dl>'+
   '<div><dt>Три контакта, один экран</dt><dd>Портрет, имя, звонок, Telegram и Instagram. Для тех, кому важно, чтобы с ними легко связались.</dd></div>'+
   '<div><dt>Визитка с портфолио</dt><dd>Покажите работы или объекты после знакомства. Клиент листает их прямо в визитке.</dd></div>'+
   '</dl></section><section class="sales-steps"><h2>От примерки до заявки</h2>'+links.slice(0,links.indexOf('<div class="collection"'))+'</section>'+
   links.slice(links.indexOf('<div class="collection"'))+'</section>'+order);
 return addStyle(head+base.slice(cut),'release-visual-gallery',await read('./gallery.css'));
}
export async function visualAtelier(page){return addStyle(await renderUnionAtelier(page),'release-visual-atelier',await read('./atelier.css'))}
export async function visualExecutiveAssets(){const [base,css]=await Promise.all([unionExecutiveAssets(),read('./executive.css')]);return {...base,css:base.css+'\n'+css}}
