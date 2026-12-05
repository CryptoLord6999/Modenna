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
  ['<h1>Ваше имя.<br><em>Ваша история.</em></h1>','<h1>Лицо<br>вашего дела.</h1>'],
  ['Шесть авторских композиций. Примерьте свою цифровую визитку, добавьте имя и портрет, а затем передайте заявку в студию.','Цифровая визитка с портретом, контактами и проектами. Всё в одной ссылке.'],
  ['id="union-personalize" href="#fitting">Мои данные','id="union-personalize" href="#fitting">Примерить свою']
 ];
 for(const [from,to] of copy){
  if(head.split(from).length!==2)throw Error('Client editorial anchor mismatch');
  head=head.replace(from,()=>to);
 }
 const font=await readFile(new URL('./client-display.woff',import.meta.url));
 const [gallery,editorial]=await Promise.all([read('./gallery.css'),read('./client-editorial.css')]);
 const face="@font-face{font-family:ModennaDisplay;src:url(data:font/woff;base64,"+font.toString('base64')+") format('woff');font-weight:800;font-style:normal;font-display:swap}";
 return addStyle(head+base.slice(cut),'release-visual-gallery',gallery+'\n'+face+'\n'+editorial);
}
export async function visualAtelier(page){return addStyle(await renderUnionAtelier(page),'release-visual-atelier',await read('./atelier.css'))}
export async function visualExecutiveAssets(){const [base,css]=await Promise.all([unionExecutiveAssets(),read('./executive.css')]);return {...base,css:base.css+'\n'+css}}
