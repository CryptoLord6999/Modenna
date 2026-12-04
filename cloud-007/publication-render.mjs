import {readFile} from 'node:fs/promises';
import {parseHTML} from 'linkedom';
import QRCode from 'qrcode';
import {normalizeDesign} from '../spatial/operator-005/orders.mjs';
const compiled=await readFile(new URL('../unity/templates/index.html',import.meta.url),'utf8');
const start=compiled.indexOf('const PACK=')+'const PACK='.length,end=compiled.indexOf(';\nconst labels=',start);
if(start<11||end<0)throw Error('Renderer pack missing');
const PACK=JSON.parse(compiled.slice(start,end));
const demo=new Set([PACK.portrait,...Object.values(PACK.objects).flatMap(a=>a.flatMap(o=>o.photos.map(p=>p[0])))]);
const safe=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
function realImage(s){if(demo.has(s)||!s)return false;const m=s.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/);if(!m)return false;const b=Buffer.from(m[2],'base64');if(b.toString('base64')!==m[2]||b.length<16)return false;return m[1]==='jpeg'?b[0]===255&&b[1]===216&&b.at(-2)===255&&b.at(-1)===217:m[1]==='png'?b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')):b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'}
export function publishable(raw){const s=normalizeDesign(raw);if(!realImage(s.portrait))throw Error('Замените демонстрационный портрет настоящим фото');if(!Object.values(s.fields).slice(2).some(Boolean))throw Error('Укажите хотя бы один контакт');if(s.selected!=='one'){const keys=Object.keys(PACK.objects);if(Object.keys(s.objects).length!==keys.length||keys.some(k=>!Array.isArray(s.objects[k])||s.objects[k].length!==PACK.objects[k].length||s.objects[k].some((o,i)=>o.title===PACK.objects[k][i].title||o.photos.length!==PACK.objects[k][i].photos.length||o.photos.some((p,j)=>!realImage(p[0])||p[1]===PACK.objects[k][i].photos[j][1]))))throw Error('Замените демонстрационные объекты, фотографии и подписи');}return s}
export function renderCard(raw){const s=publishable(raw),spec=PACK.templates[s.selected],{document:doc}=parseHTML(spec.html);const {name,role,phone,telegram,instagram}=s.fields;
const contacts={phone:phone?'tel:'+phone:'',telegram:telegram?'https://t.me/'+telegram:'',instagram:instagram?'https://www.instagram.com/'+instagram+'/':''};
doc.title=name+' · '+role;doc.querySelector('#name').textContent=name;doc.querySelector('.identity p').textContent=role;doc.querySelector('.portrait').setAttribute('src',s.portrait);doc.querySelector('#deck').setAttribute('aria-label','Визитка '+name);doc.querySelector('.contacts').setAttribute('aria-label','Контакты '+name);
doc.querySelectorAll('.contacts a').forEach((a,i)=>{const u=Object.values(contacts)[i];a.setAttribute('href',u||'#');if(!u){a.setAttribute('aria-disabled','true');a.style.opacity='.45'}else if(u.startsWith('https:')){a.setAttribute('target','_blank');a.setAttribute('rel','noopener noreferrer')}});
const ask=doc.querySelector('#ask-max');if(ask){ask.setAttribute('href',contacts.instagram||'#');ask.setAttribute('aria-label','Написать · '+name);if(!contacts.instagram)ask.hidden=true;else{ask.setAttribute('target','_blank');ask.setAttribute('rel','noopener noreferrer')}}
const scripts=['const UNITY='+safe(contacts)+';\nconst maxShortlistObjects='+safe(s.selected==='one'?{}:s.objects)+';',...spec.scripts,"document.addEventListener('click',e=>{if(e.target.closest('a[aria-disabled=true],#ask-max[href=\"#\"]')){e.preventDefault();e.stopImmediatePropagation()}},true);"];
for(const code of scripts){const script=doc.createElement('script');script.textContent=code.replace(/<\/script/gi,'<\\/script');doc.body.append(script)}
return '<!doctype html>\n'+doc.documentElement.outerHTML}
const escape=v=>String(v).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
function fold(s){let out='',line='',size=0;for(const c of s){const n=Buffer.byteLength(c);if(size+n>75){out+=line+'\r\n';line=' ';size=1}line+=c;size+=n}return out+line}
export function vcard(s,url){const f=s.fields;return ['BEGIN:VCARD','VERSION:3.0','N:;'+escape(f.name)+';;;','FN:'+escape(f.name),'TITLE:'+escape(f.role),...(f.phone?['TEL;TYPE=CELL:'+escape(f.phone)]:[]),'URL:'+escape(url),'END:VCARD'].map(fold).join('\r\n')+'\r\n'}
export function ndef(url){const https=url.startsWith('https://'),http=url.startsWith('http://');if(!https&&!http)throw Error('Invalid URL');const body=Buffer.concat([Buffer.from([https?4:3]),Buffer.from(url.slice(https?8:7),'utf8')]);if(body.length<256)return Buffer.concat([Buffer.from([0xd1,1,body.length,0x55]),body]);const h=Buffer.alloc(7);h[0]=0xc1;h[1]=1;h.writeUInt32BE(body.length,2);h[6]=0x55;return Buffer.concat([h,body])}
export const qr=url=>QRCode.toBuffer(url,{type:'png',errorCorrectionLevel:'M',margin:4,width:512});
