import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function once(text,from,to){
  if(text.indexOf(from)<0||text.indexOf(from)!==text.lastIndexOf(from))throw Error('Smart Experience anchor mismatch: '+from.slice(0,60));
  return text.replace(from,()=>to);
}
export function applySmart(page,css,js){
  const cut=page.indexOf('<script');
  if(cut<0||!page.includes('data-mdn-surface="gallery"')||page.includes('signature-smart-style'))throw Error('Smart Experience input mismatch');
  let head=page.slice(0,cut);
  head=once(head,'</head>','<style id="signature-smart-style">'+css+'</style></head>');
  head=once(head,'<div class="collection" id="collection">','<ol class="smart-path" aria-label="Этапы примерки"><li><a id="smart-step-format" href="#collection"><span>01</span>Выбор визитки</a></li><li><a id="smart-step-fit" href="#fitting"><span>02</span>Ваши данные</a></li><li><a id="smart-step-order" href="#order"><span>03</span>Заявка</a></li></ol><div class="collection" id="collection">');
  head=once(head,'<button class="secondary" id="reset-photo"','<p id="smart-photo-note">Портрет необязателен. JPEG, PNG или WebP до 8 МБ.</p><button class="secondary" id="reset-photo"');
  head=once(head,'<button class="cta" id="submit-order"','<section class="smart-review" aria-label="Проверка заявки"><h3>Перед отправкой</h3><dl><dt>Композиция</dt><dd id="smart-review-format"></dd><dt>Имя и профессия</dt><dd id="smart-review-profile"></dd><dt>Фото</dt><dd id="smart-review-photo"></dd><dt>Контакты</dt><dd id="smart-review-contacts"></dd></dl><p>Тестовая заявка бесплатна. Пароль не нужен. Используйте вымышленные данные.</p></section><button class="cta" id="submit-order"');
  head=once(head,'<button type="button" class="secondary" id="receipt-download">','<a id="smart-account" href="/desk">Перейти к заказам</a><button type="button" class="secondary" id="receipt-download">');
  const tail=page.slice(cut),end='</script></body></html>';
  if(!tail.endsWith(end)||js.toLowerCase().includes('</script'))throw Error('Smart Experience script boundary mismatch');
  return head+tail.slice(0,-end.length)+ '</script><script id="signature-smart-script">'+js+'</script></body></html>';
}
export async function renderSmart(page){
  const [css,js]=await Promise.all([read('./experience.css'),read('./experience.js')]);
  return applySmart(page,css,js);
}
