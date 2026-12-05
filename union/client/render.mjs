import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function once(s,a,b){if(s.indexOf(a)<0||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Union Client anchor mismatch: '+a);return s.replace(a,()=>b)}
export function applyClient(page,css,js){
 const cut=page.indexOf('<script'),end='</body></html>';
 if(cut<0||!page.endsWith(end)||page.includes('data-union-client=')||/<\/style/i.test(css)||/<\/script/i.test(js))throw Error('Union Client input mismatch');
 let head=page.slice(0,cut);
 head=once(head,'</head>','<style id="union-client-style">'+css+'</style></head>');
 head=once(head,'<body data-mdn-surface="gallery">','<body data-mdn-surface="gallery" data-union-client="003">');
 head=once(head,'<a class="wordmark" href="#top"','<a class="wordmark" href="/union"');
 head=once(head,'<h1>Ваше имя.<br><em>Ваша история.</em></h1>','<h1>Ваше имя.<br><em>Ваша история.</em></h1>');
 head=once(head,'<p class="lead">Покажите свою работу и оставьте контакты в одной ссылке. Выберите визитку и сразу посмотрите, как она будет выглядеть с вашим именем и фото.</p>','<p class="lead">Шесть авторских композиций. Примерьте свою цифровую визитку, добавьте имя и портрет, а затем передайте заявку в студию.</p>');
 head=once(head,'<div class="stage-foot">','<div class="union-format-nav" aria-label="Переключение композиций"><button id="union-prev" type="button" aria-label="Предыдущая композиция">←</button><span id="union-position" role="status" aria-live="polite"></span><button id="union-next" type="button" aria-label="Следующая композиция">→</button><a id="union-personalize" href="#fitting">Мои данные</a></div><div class="stage-foot">');
 head=once(head,'<span>modenna. / Signature Gallery 003</span>','<span>modenna. / Native Union Atelier</span>');
 head=once(head,'<a id="smart-account" href="/desk">Перейти к заказам</a>','<a id="smart-account" href="/desk">Перейти к заказам</a><a class="union-home" href="/union">В рабочее пространство</a>');
 return head+page.slice(cut,-end.length)+'<script id="union-client-script">'+js+'</script>'+end;
}
export async function renderClient(page){const [css,js]=await Promise.all([read('./client.css'),read('./client.js')]);return applyClient(page,css,js)}
