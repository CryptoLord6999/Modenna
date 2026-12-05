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
  ['<p class="product-type">Цифровые визитки · Индивидуальный дизайн</p>','<p class="product-type signature-type">Цифровые визитки на заказ</p>'],
  ['<h1>Ваше имя.<br><em>Ваша история.</em></h1>','<h1><span>Представьтесь</span> <em>одной ссылкой</em></h1>'],
  ['Шесть авторских композиций. Примерьте свою цифровую визитку, добавьте имя и портрет, а затем передайте заявку в студию.','Ваш портрет, контакты и работы в визитке, которую удобно отправить сразу после встречи'],
  ['id="union-personalize" href="#fitting">Мои данные','id="union-personalize" href="#fitting">Примерить свою']
 ];
 for(const [from,to] of copy){
  if(head.split(from).length!==2)throw Error('Client showroom anchor mismatch');
  head=head.replace(from,()=>to);
 }
 const pick='<a id="union-personalize" href="#fitting">Примерить свою</a>';
 const previous='<a class="cta" href="#fitting" id="start-fitting">Примерить визитку</a><p class="note">Примерка без регистрации и оплаты.</p>';
 if(head.split(pick).length!==2||head.split(previous).length!==2)throw Error('Client CTA anchor mismatch');
 head=head.replace(pick,'').replace(previous,()=>'<a id="start-fitting" href="#fitting" hidden>Примерить визитку</a>'+pick+'<p class="note sales-note">Без регистрации и оплаты</p>');
 const start=head.indexOf('<ol class="smart-path"');
 const end=head.indexOf('</div></div></div>',start);
 const order='<section class="order" id="order">';
 if(start<0||end<0||head.split(order).length!==2)throw Error('Client content anchor mismatch');
 const links=head.slice(start,end+12)
   .replace('Выбор визитки','Выберите формат').replace('Ваши данные','Добавьте имя и фото').replace('>Заявка<','>Отправьте заявку<');
 head=head.slice(0,start)+head.slice(end+12);
 head=head.replace(order,()=>'<section class="sales-details" aria-label="Форматы и примерка">'+
   '<section class="sales-value"><h2>Контакты или целое портфолио</h2><dl>'+
   '<div><dt>Визитка на одну страницу</dt><dd>Имя, портрет и три способа связаться: звонок, Telegram и Instagram</dd></div>'+
   '<div><dt>Визитка с портфолио</dt><dd>Галерея работ или объектов, которую можно листать прямо в визитке</dd></div>'+
   '</dl></section><section class="sales-steps"><h2>Как получить визитку</h2>'+links.slice(0,links.indexOf('<div class="collection"'))+'</section>'+
   links.slice(links.indexOf('<div class="collection"'))+'</section>'+order);
 head=head.replace('Ваша визитка<br>на заказ.','Закажите свою<br>визитку').replace('Примерка без обязательств.','Примерка без обязательств').replace('Оставьте данные для персональной визитки. Композицию и содержание можно будет уточнить с оператором.', 'Отправьте выбранный вариант в студию. Композицию и содержание можно будет уточнить с оператором');
 const phone='<div class="phone"><iframe';
 if(head.split(phone).length!==2)throw Error('Phone preview anchor mismatch');
 head=head.replace(phone,()=>'<div class="phone"><span class="phone-camera" aria-hidden="true"></span><iframe');
 head=head.replace('Интерактивная примерка</span>','Визитка в действии</span>');
 const motion=`(()=>{const stage=document.querySelector('.stage'),preview=document.getElementById('preview'),picker=document.getElementById('mobile-format');
 if(!stage||!preview||!picker)return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const tones=['mist','ocean','graphite','mist','dusk','ocean'];
 let last=picker.value;
 let animation;
 preview.addEventListener('load',()=>{
   if(!picker.value||picker.value===last)return;
   last=picker.value;
   document.body.dataset.showroomTone=tones[picker.selectedIndex]||'ocean';
   if(media.matches||!preview.animate)return;
   if(animation)animation.cancel();
   animation=preview.animate([{opacity:.72,transform:'scale(.987)'},{opacity:1,transform:'scale(1)'}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'});
 });
 })();`;
 const styled=addStyle(head+base.slice(cut),'release-visual-gallery',await read('./gallery.css'));
 return styled.replace('</body></html>',()=>'<script id="release-showroom-motion">'+motion+'</script></body></html>');
}
export async function visualAtelier(page){return addStyle(await renderUnionAtelier(page),'release-visual-atelier',await read('./atelier.css'))}
export async function visualExecutiveAssets(){const [base,css]=await Promise.all([unionExecutiveAssets(),read('./executive.css')]);return {...base,css:base.css+'\n'+css}}
