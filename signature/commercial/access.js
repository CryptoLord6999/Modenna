'use strict';
const $=id=>document.getElementById(id);
let busy=false;
function clear(){$('secret').hidden=true;$('code').value='';$('recovery').value=''}
window.addEventListener('pagehide',clear);
async function request(path,data){const res=await fetch('/api/access/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const d=await res.json();if(!res.ok)throw Error(d.error||'Ошибка');return d}
async function run(button,fn){if(busy)return;busy=true;button.disabled=true;$('status').textContent='';try{await fn()}catch(e){$('status').textContent=e.message}finally{busy=false;button.disabled=false}}
$('issue').onclick=()=>run($('issue'),async()=>{if(!confirm('Создать новый код? Предыдущий перестанет действовать.'))return;clear();const d=await request('issue',{});$('code').value=d.code;$('secret').hidden=false;$('status').textContent='Код создан. Сохраните его сейчас.'});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('code').value);$('status').textContent='Код скопирован'}catch{$('code').select();$('status').textContent='Скопируйте выделенный код вручную'}};
$('recover').onsubmit=e=>{e.preventDefault();const code=$('recovery').value.trim();clear();run($('recover').querySelector('button'),async()=>{await request('recover',{code});location.replace('/desk')})};
