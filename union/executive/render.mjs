import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function once(s,a,b){if(s.indexOf(a)<0||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Union Executive anchor mismatch: '+a);return s.replace(a,()=>b)}
export function applyUnionExecutive(page){
 if(page.includes('union-executive.js'))throw Error('Union Executive already applied');
 page=once(page,'</head>','<link rel="stylesheet" href="/union-executive.css"><script defer src="/union-executive.js"></script></head>');
 page=once(page,'<body data-mdn-surface="executive">','<body data-mdn-surface="executive" data-union-executive="006">');
 page=once(page,'<a class="brand" href="/desk">','<a class="brand" href="/union">');
 page=once(page,'<h1>Состояние завода</h1>','<h1>Состояние завода.</h1>');
 page=once(page,'<div class="columns">','<section id="union-snapshot" aria-labelledby="union-snapshot-title"><div class="union-snapshot-head"><div><p class="union-kicker">Текущий срез</p><h2 id="union-snapshot-title">Производственный ритм</h2></div><p id="union-snapshot-status" role="status">Загрузка…</p></div><div class="union-metrics"><div><span>В производстве</span><strong id="union-production">—</strong><small>Новые, в работе и контроль качества</small></div><div><span>У клиента</span><strong id="union-awaiting">—</strong><small>Ожидают согласования</small></div><div><span>Согласованы</span><strong id="union-approved">—</strong><small id="union-share">Доля текущего портфеля</small></div></div><div class="union-subs"><h3>Состояние подписок</h3><dl><div><dt>Активные</dt><dd id="union-active">—</dd></div><div><dt>На паузе</dt><dd id="union-paused">—</dd></div><div><dt>Закрытые</dt><dd id="union-cancelled">—</dd></div></dl></div><p class="union-note">Срез на момент ответа сервера, независимо от выбранного периода. Доля согласованных не является конверсией. MRR и поступления учитываются отдельно.</p></section><div class="columns">');
 return page;
}
export async function unionExecutiveAssets(){
 const [css,model,js]=await Promise.all([read('./executive.css'),read('./model.mjs'),read('./executive.js')]);
 // Pure function module is also tested directly; compose into the local classic script.
 return {decorate:applyUnionExecutive,css,js:'(()=>{\n'+model.replace('export function summarize','function summarize')+'\n'+js+'\n})();'};
}
