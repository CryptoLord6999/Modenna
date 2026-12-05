import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function once(s,a,b){if(s.indexOf(a)<0||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Union Atelier anchor mismatch: '+a);return s.replace(a,()=>b)}
export function applyUnionAtelier(page,css,js){
 const cut=page.indexOf('<script'),end='</body></html>',tail=page.slice(cut).trimEnd();
 if(cut<0||!tail.endsWith(end)||page.includes('data-union-atelier=')||/<\/style/i.test(css)||/<\/script/i.test(js))throw Error('Union Atelier input mismatch');
 let head=page.slice(0,cut);
 head=once(head,'</head>','<style id="union-atelier-style">'+css+'</style></head>');
 head=once(head,'<body data-mdn-surface="atelier">','<body data-mdn-surface="atelier" data-union-atelier="004">');
 head=once(head,'<div class="tag">ПРОИЗВОДСТВО / 01</div><h1>Композиция.<br>Не конструктор.</h1><p>Шесть форматов на едином наборе данных. Выберите композицию, замените содержание и выпустите отдельный HTML.</p>','<div class="tag">MODENNA / ATELIER</div><h1>Композиция.</h1><p>Настройте содержание и сохраните макет через кабинет заказа.</p>');
 head=once(head,'<p id="atelier-summary"></p>','<div id="union-context" aria-label="Контекст макета"><p id="atelier-summary"></p><span id="union-format-index"></span><span id="union-edit-state" role="status"></span></div><nav id="union-tools" aria-label="Быстрые инструменты холста"><button id="union-edit" type="button" aria-pressed="false">Правка</button><button id="union-profile" type="button">Имя</button><button id="union-photo" type="button">Фото</button><button id="union-objects" type="button">Объекты</button><button id="union-formats" type="button">Форматы</button></nav>');
 return head+tail.slice(0,-end.length)+'<script id="union-atelier-script">'+js+'</script>'+end+page.slice(cut+tail.length);
}
export async function renderUnionAtelier(page){const [css,js]=await Promise.all([read('./atelier.css'),read('./atelier.js')]);return applyUnionAtelier(page,css,js)}
