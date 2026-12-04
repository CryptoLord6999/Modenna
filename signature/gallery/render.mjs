import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function once(text,from,to){
  if(text.indexOf(from)<0||text.indexOf(from)!==text.lastIndexOf(from))throw Error('Gallery anchor mismatch: '+from.slice(0,60));
  return text.replace(from,()=>to);
}
// Only the outer document before the first script is transformed. Embedded card
// assets, preview renderer, form handlers and guest bridge remain byte-identical.
export function applyGallery(page,tokens,styles){
  const cut=page.indexOf('<script');
  if(cut<0||page.includes('data-mdn-surface="gallery"'))throw Error('Gallery input mismatch');
  let head=page.slice(0,cut);
  head=once(head,'</head>','<style id="signature-gallery-style">'+tokens+'\n'+styles+'</style></head>');
  head=once(head,'<body>','<body data-mdn-surface="gallery">');
  head=once(head,'<h1>Ваше имя.<br>Ваш адрес.</h1>','<h1>Ваше имя.<br><em>Ваша история.</em></h1>');
  head=once(head,'Цифровые визитки на заказ','Цифровые визитки · Индивидуальный дизайн');
  head=once(head,'modenna. / client experience 004','modenna. / Signature Gallery 003');
  head=once(head,'</section></main>','</section><section class="gallery-pilot" aria-label="Условия пилота"><h2>Примерка без обязательств.</h2><p>Сейчас открыт тестовый режим. Примерка и тестовая заявка бесплатны. Реальные платежи не принимаются; условия изготовления и обслуживания будут подтверждены перед коммерческим запуском. Используйте только вымышленные данные.</p></section></main>');
  return head+page.slice(cut);
}
export async function renderGallery(page){
  const [tokens,styles]=await Promise.all([read('../design/tokens.css'),read('./gallery.css')]);
  return applyGallery(page,tokens,styles);
}
