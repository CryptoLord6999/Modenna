import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function once(s,a,b){if(s.indexOf(a)<0||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Union Command anchor mismatch: '+a);return s.replace(a,()=>b)}
export function applyUnionCommand(page){
 if(page.includes('union-command.js'))throw Error('Union Command already applied');
 page=once(page,'</head>','<link rel="stylesheet" href="/union-command.css"><script defer src="/union-command.js"></script></head>');
 page=once(page,'<span id="identity">','<a id="union-home" href="/union" hidden>Обзор</a><span id="identity">');
 page=once(page,'<aside><h1>Заказы</h1>','<aside><div id="union-queue-label" hidden>MODENNA / PRODUCTION</div><h1>Заказы</h1>');
 page=once(page,'<p id="brief"></p>','<p id="brief"></p><section id="union-order-context" hidden aria-label="Следующий шаг"><p class="union-overline">Следующий шаг</p><p id="union-next"></p><nav id="union-order-tools" aria-label="Навигация по заказу"><button type="button" id="union-focus-queue">Очередь</button><button type="button" id="union-focus-actions" hidden>Действия</button><button type="button" id="union-focus-canvas" hidden>Макет</button><button type="button" id="union-focus-quality" hidden>Контроль качества</button><button type="button" id="union-focus-history" hidden>История</button></nav></section>');
 return page;
}
export async function unionCommandAssets(){const [css,js]=await Promise.all([read('./command.css'),read('./command.js')]);return {decorate:applyUnionCommand,css,js}}
