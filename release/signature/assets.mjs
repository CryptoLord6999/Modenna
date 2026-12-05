import {readFile} from 'node:fs/promises';
import {unionCommandAssets} from '../../union/command/render.mjs';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
// Compose existing adapter; no new route or modified accepted asset.
export async function releaseCommandAssets(){
 const [base,css,js]=await Promise.all([unionCommandAssets(),read('./command.css'),read('./command.js')]);
 return {decorate:base.decorate,css:base.css+'\n'+css,js:base.js+'\n'+js};
}
