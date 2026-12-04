import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function once(s,a,b){
 if(s.indexOf(a)<0||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Atelier anchor mismatch: '+a.slice(0,60));
 return s.replace(a,()=>b);
}
export function applyAtelier(page,css,js){
 const cut=page.indexOf('<script');
 if(cut<0||page.includes('signature-atelier-style'))throw Error('Atelier input mismatch');
 let head=page.slice(0,cut);
 head=once(head,'</head>','<style id="signature-atelier-style">'+css+'</style></head>');
 head=once(head,'<body>','<body data-mdn-surface="atelier">');
 head=once(head,'<fieldset><legend>01 · Формат','<nav id="atelier-nav" class="atelier-nav" aria-label="Инструменты Studio"><button type="button" data-atelier-target="formats">Композиция</button><button type="button" data-atelier-target="profile">Профиль</button><button type="button" data-atelier-target="canvas">Правка на холсте</button><button type="button" id="atelier-objects-nav" data-atelier-target="objects">Объекты</button></nav><fieldset><legend>01 · Формат');
 head=once(head,'<label for="phone">','<div class="atelier-meta"><img id="atelier-portrait" alt="Текущий портрет"><div><p>Портрет в макете</p><p id="atelier-photo-detail"></p></div></div><div id="atelier-crop" aria-label="Кадрирование портрета"><button type="button" data-crop="1">Квадрат 1:1</button><button type="button" data-crop="0.75">Портрет 3:4</button><button type="button" id="atelier-restore-photo">Вернуть исходное фото</button></div><p id="atelier-feedback" role="status"></p><label for="phone">');
 head=once(head,'<summary>03 · Объекты и фотографии','<summary id="atelier-catalog-summary">03 · Объекты и фотографии');
 head=once(head,'<iframe title="Предпросмотр визитки"','<p id="atelier-summary"></p><iframe title="Предпросмотр визитки"');
 const end='</body></html>',raw=page.slice(cut),tail=raw.trimEnd(),trailing=raw.slice(tail.length);
 if(!tail.endsWith(end)||js.toLowerCase().includes('</script'))throw Error('Atelier boundary mismatch');
 return head+tail.slice(0,-end.length)+'<script id="signature-atelier-script">'+js+'</script>'+end+trailing;
}
export async function atelierAssets(){
 const [tokens,css,js]=await Promise.all([read('../design/tokens.css'),read('./atelier.css'),read('./atelier.js')]);
 return page=>applyAtelier(page,tokens+'\n'+css,js);
}
