import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function once(s,a,b){if(s.indexOf(a)<0||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Live anchor mismatch');return s.replace(a,()=>b)}
export function applyLive(html){
 if(html.includes('signature-live.js'))throw Error('Live already applied');
 html=once(html,'</head>','<link rel="stylesheet" href="/signature-live.css"><script defer src="/signature-live.js"></script></head>');
 return once(html,'<div id="qc"></div>','<div id="qc"></div><section id="live-panel" aria-label="Контроль выпуска" hidden><h3>Контроль выпуска</h3><dl><dt>Макет</dt><dd id="live-version"></dd><dt>Согласование</dt><dd id="live-approval"></dd><dt>Публикация</dt><dd id="live-publication"></dd></dl><ol id="live-quality" aria-label="Проверки качества"></ol><div id="live-revisions" hidden><label for="live-revision">История сохранённых версий (до 100 предыдущих)</label><select id="live-revision"></select><button type="button" id="live-restore">Восстановить в черновик</button></div><p id="live-message" role="status"></p></section>');
}
export async function liveAssets(){const [css,js]=await Promise.all([read('./live.css'),read('./live.js')]);return {css,js}}
