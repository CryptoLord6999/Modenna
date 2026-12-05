import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function once(s,a,b){if(s.indexOf(a)<0||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Union Live anchor mismatch: '+a);return s.replace(a,()=>b)}
export function applyUnionLive(page){
 if(page.includes('union-live.js'))throw Error('Union Live already applied');
 page=once(page,'</head>','<link rel="stylesheet" href="/union-live.css"><script defer src="/union-live.js"></script></head>');
 return once(page,'<h3>Контроль выпуска</h3>','<h3>Контроль выпуска</h3><div id="union-release-context" hidden><p class="union-release-label">MODENNA / LIVE</p><p id="union-release-next"></p></div>');
}
export async function unionLiveAssets(){const [css,js]=await Promise.all([read('./live.css'),read('./live.js')]);return {decorate:applyUnionLive,css,js}}
