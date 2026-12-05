import {readFile} from 'node:fs/promises';
import {releaseCommandAssets} from '../signature/assets.mjs';
import {renderClient} from '../../union/client/render.mjs';
import {renderUnionAtelier} from '../../union/atelier/render.mjs';
import {unionExecutiveAssets} from '../../union/executive/render.mjs';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function addStyle(page,id,css){
 if(page.includes('id="'+id+'"')||/<\/style/i.test(css)||page.split('</head>').length!==2)throw Error('Visual layer mismatch');
 return page.replace('</head>',()=>'<style id="'+id+'">'+css+'</style></head>');
}
export async function visualCommandAssets(){
 const [base,css,js]=await Promise.all([releaseCommandAssets(),read('./command.css'),read('./command.js')]);
 return {...base,css:base.css+'\n'+css,js:base.js+'\n'+js};
}
export async function visualClient(page){return addStyle(await renderClient(page),'release-visual-gallery',await read('./gallery.css'))}
export async function visualAtelier(page){return addStyle(await renderUnionAtelier(page),'release-visual-atelier',await read('./atelier.css'))}
export async function visualExecutiveAssets(){const [base,css]=await Promise.all([unionExecutiveAssets(),read('./executive.css')]);return {...base,css:base.css+'\n'+css}}
