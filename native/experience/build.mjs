// Build only local synthetic previews with the already accepted renderer.
import {readFile,mkdir,writeFile,rm} from 'node:fs/promises';
import {deflateSync} from 'node:zlib';
import {renderCard} from '../../cloud-007/publication-render.mjs';
import assert from 'node:assert/strict';
const source=await readFile(new URL('../../unity/templates/index.html',import.meta.url),'utf8');
const pack=JSON.parse(source.slice(source.indexOf('const PACK=')+11,source.indexOf(';\nconst labels=')));
const keys=['contact','original','poster','winter','light','one'];
assert.deepEqual(Object.keys(pack.templates).sort(),[...keys].sort());
function crc32(buf){let c=0xffffffff;for(const b of buf){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
function chunk(type,data){const size=Buffer.alloc(4),crc=Buffer.alloc(4),body=Buffer.concat([Buffer.from(type),data]);size.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(body));return Buffer.concat([size,body,crc])}
// Deterministic abstract artwork, no real portrait or property photograph.
function artwork(seed,portrait=false){const w=240,h=300,raw=Buffer.alloc(h*(1+w*3));const tones=[[84,107,93],[135,108,88],[83,99,119],[169,161,142],[63,81,76]];const base=tones[seed%tones.length];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*(1+w*3)+1+x*3;const head=((x-120)/47)**2+((y-102)/55)**2<1;const body=((x-120)/83)**2+((y-246)/106)**2<1;const plane=(x+y*(seed%3+1)*.38)>160+seed*3;const v=portrait?(head||body?35:-12):(plane?26:-18);for(let c=0;c<3;c++)raw[i+c]=Math.max(0,Math.min(255,base[c]+v+Math.round(y/h*19)));}
 const hdr=Buffer.alloc(13);hdr.writeUInt32BE(w);hdr.writeUInt32BE(h,4);hdr[8]=8;hdr[9]=2;
 return 'data:image/png;base64,'+Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',hdr),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]).toString('base64');
}
const objects=structuredClone(pack.objects);let n=0;
for(const arr of Object.values(objects))for(const o of arr){o.title='Учебная композиция '+(++n);for(const [i,p] of o.photos.entries()){p[0]=artwork((n+i)%5);p[1]='Абстрактный образец '+(i+1)}}
const out=new URL('../shell/previews/',import.meta.url);await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const key of keys){
 let html=renderCard({selected:key,portrait:artwork(0,true),fields:{name:'Анна Орлова',role:'Архитектор',phone:'',telegram:'modenna_demo',instagram:''},objects:key==='one'?{}:objects});
 // Replace any remaining source-kit image URLs, including decorative thumbnails.
 html=html.replace(/data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+/g,m=>m.startsWith('data:image/png;')?m:artwork(2));
 for(const a of [pack.portrait,...Object.values(pack.objects).flatMap(arr=>arr.flatMap(o=>o.photos.map(p=>p[0])))])assert.ok(!html.includes(a),'Original source image leaked');
 // Restrict network and navigation, isolate scripts; no public publication.
 const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">';
 const bridge='<script>'+String.raw`(()=>{
  const key=`+JSON.stringify(key)+String.raw`;
  function send(type,extra={}){parent.postMessage({kind:'mdn-native-preview',key,type,...extra},'*')}
  document.addEventListener('click',e=>{const target=e.target instanceof Element?e.target:null;if(!target)return;const field=target.closest('#name')?'name':target.closest('.identity p')?'role':null;if(field){e.preventDefault();e.stopImmediatePropagation();send('edit',{field});return}if(target.closest('a')){e.preventDefault();e.stopImmediatePropagation()}},true);
  addEventListener('message',e=>{const d=e.data;if(e.source!==parent||!d||d.kind!=='mdn-native-fields'||d.key!==key||!Number.isSafeInteger(d.seq)||typeof d.name!=='string'||typeof d.role!=='string')return;document.getElementById('name').textContent=d.name.slice(0,60)||'Ваше имя';document.querySelector('.identity p').textContent=d.role.slice(0,70)||'Профессия';send('applied',{seq:d.seq})});
  addEventListener('DOMContentLoaded',()=>send('ready'),{once:true});
 })();`+'</script>';
 assert.equal(html.split('<head>').length,2);html=html.replace('<head>','<head>'+csp+bridge);
 assert.ok(!html.includes(pack.portrait));assert.ok(!html.includes('const PACK='));
 await writeFile(new URL(key+'.html',out),html);
}
await writeFile(new URL('manifest.json',out),JSON.stringify({formats:keys,synthetic:true,renderer:'cloud-007/publication-render.mjs'}));
console.log('PASS six synthetic previews generated from unchanged publication renderer');
