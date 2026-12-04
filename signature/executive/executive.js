/* Authorized director dashboard only; no new financial writes. */
(()=>{
 const originalApi=api;
 // Native meters work under strict CSP without inline styles.
 bars=function(id,data,format){
   const root=$(id);root.replaceChildren();
   const max=Math.max(1,...data.map(x=>Number(x[1])||0));
   for(const [name,n] of data){
     const row=document.createElement('div'),label=document.createElement('span'),meter=document.createElement('meter'),value=document.createElement('strong');
     row.className='barrow';label.textContent=name;meter.min=0;meter.max=max;meter.value=Math.max(0,Number(n)||0);meter.setAttribute('aria-label',name);value.textContent=format(n);row.append(label,meter,value);root.append(row);
   }
 };
 const clear=()=>{for(const id of ['executive-daily','executive-categories'])$(id).replaceChildren();$('executive-period').textContent='Нет актуальных данных';};
 function enhance(d){
   const days=new Map();
   for(const x of d.daily){if(!days.has(x.day))days.set(x.day,[0,0]);days.get(x.day)[x.kind==='income'?0:1]+=Number(x.total)}
   rows('executive-daily',[...days].map(([day,[a,b]])=>[day,fmt(a),fmt(b),fmt(a-b)]));
   rows('executive-categories',d.finance.map(x=>[x.kind==='income'?'Поступление':'Расход',labels[x.category]||x.category,fmt(Number(x.total)),x.count]));
   $('executive-period').textContent=d.from+' — '+d.to+' · UTC · RUB';
 }
 // The inherited load has its own generation guard; use the same guard.
 api=async function(path,data){
   const g=generation,isDashboard=path.startsWith('dashboard?');
   try{const d=await originalApi(path,data);if(isDashboard&&g===generation)enhance(d);return d}
   catch(e){if(isDashboard&&g===generation)clear();throw e}
 };
 // Initial load began before this deferred script; request a fresh guarded load.
 clear();load();
})();


// Human-readable shell label; version stays available in the original footer.
document.querySelector('body[data-mdn-surface="executive"] header span').textContent='Управление';
