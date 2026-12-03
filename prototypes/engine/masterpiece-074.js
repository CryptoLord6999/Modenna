/* Genesis 009.1: original Masterpiece 074 source slices.
 * Source blob: 8b7c3865373f28df0f98b63fac802e92cc5c8112.
 * No original DB, application startup or DOM styling injected.
 * QR library attribution retained from original source.
 */
const MP074=(()=>{
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=n=>new Intl.NumberFormat('ru-RU').format(Math.round(Number(n)||0));
const rub=n=>nf(n)+' ₽';

const initials=n=>String(n||'ME').trim().split(/\s+/).slice(0,2).map(w=>(w[0]||'').toUpperCase()).join('')||'ME';

const TARIFFS={start:{t:'Старт',price:5900,monthly:290,max:6},pro:{t:'Про',price:14900,monthly:490,max:9},premium:{t:'Премиум',price:24900,monthly:990,max:9}};
const THEMES={
  aurora:{name:'Аврора',a:'#7c5cff',b:'#ff4d8d',bg:'#120e20',ink:'#f2eeff'},
  ocean:{name:'Океан',a:'#1f8fff',b:'#3fd2ff',bg:'#0a1420',ink:'#eaf6ff'},
  rose:{name:'Роза',a:'#ff4d8d',b:'#ff8a5c',bg:'#170a12',ink:'#ffeef5'},
  lime:{name:'Лайм',a:'#a3ff3f',b:'#3fd2ff',bg:'#0c1208',ink:'#f2ffe8'},
  sand:{name:'Песок',a:'#ffb020',b:'#ff7a4d',bg:'#141007',ink:'#fff4e2'},
  midnight:{name:'Полночь',a:'#5c7cff',b:'#9d7bff',bg:'#070b18',ink:'#e8ecff'},
  noir:{name:'Noir · графит и золото',a:'#d5b87d',b:'#e7d8b8',bg:'#141311',ink:'#f6f1e7'},
  atelier:{name:'Atelier · серебро и дымка',a:'#b8c5dd',b:'#d8e1ec',bg:'#10151d',ink:'#edf3fb'},
  cedar:{name:'Cedar · шалфей и бронза',a:'#b5d4b8',b:'#dac4a0',bg:'#101913',ink:'#edf5e9'}
};
const ACCENTS={auto:null,vio:'#7c5cff',mag:'#ff4d8d',cyan:'#3fd2ff',acid:'#a3ff3f',amb:'#ffb020'};
const ACCNAME={vio:'Фиолет',mag:'Маджента',cyan:'Циан',acid:'Лайм',amb:'Янтарь'};
const TRANS={
  swipe:{t:'Свайп',d:'классический сдвиг кадров',ico:'⇄'},
  stack:{t:'Стопка',d:'экраны как колода карт',ico:'▤'},
  cube:{t:'Куб',d:'3D-поворот грани',ico:'◧'},
  fade:{t:'Растворение',d:'мягкое проявление',ico:'◌'},
  film:{t:'Плёнка',d:'кадр с натяжением',ico:'▞'}
};
const TRANSKEYS=Object.keys(TRANS);
const COVERS={
  ava:{t:'Аватар',d:'классика · фото-кружок',ico:'◉'},
  half:{t:'Половина',d:'фото на пол-экрана',ico:'◧'},
  split:{t:'Сбоку',d:'фото слева, текст справа',ico:'◨'},
  full:{t:'Во весь экран',d:'фото фоном, текст поверх',ico:'▣'}
};
const COVERKEYS=Object.keys(COVERS);
const MODS={cover:{t:'Обложка',i:'✨',lock:1},about:{t:'Обо мне',i:'👤'},services:{t:'Услуги',i:'🧾'},why:{t:'Почему я',i:'✦'},reviews:{t:'Отзывы',i:'★'},promo:{t:'Акция',i:'🎁'},book:{t:'Запись',i:'📅'},contacts:{t:'Контакты',i:'💬'},qr:{t:'QR и ссылка',i:'⌁'}};
const ALLMODS=Object.keys(MODS);

const SLOP=['в современном мире','не имеет аналогов','команда профессионалов','индивидуальный подход','высокое качество','широкий спектр','динамично развивающ','лидер рынка','на сегодняшний день','стремимся к совершенству','гарантируем качество','лучшие специалисты','уникальное предложение','инновационные решения','мы предлагаем вам','является одним из'];
function findSlop(t){t=String(t||'').toLowerCase();return SLOP.filter(s=>t.indexOf(s)>=0)}

function demoPhoto(i){
  const P=[
    ['#31205a','#ff4d8d','#ffb020','#ffe3ef'],
    ['#0e2a3d','#3fd2ff','#a3ff3f','#dffcff'],
    ['#1c1c2e','#5c7cff','#9d7bff','#e8ecff'],
    ['#2a1408','#ffb020','#ff7a4d','#ffe9c9']
  ];
  const p=P[i%P.length];
  const svg="<svg xmlns='http://www.w3.org/2000/svg' width='640' height='800' viewBox='0 0 640 800'>"
    +"<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>"
    +"<stop offset='0' stop-color='"+p[0]+"'/><stop offset='1' stop-color='"+p[1]+"'/></linearGradient>"
    +"<radialGradient id='r' cx='.72' cy='.22' r='.85'>"
    +"<stop offset='0' stop-color='"+p[3]+"' stop-opacity='.85'/><stop offset='1' stop-color='"+p[3]+"' stop-opacity='0'/></radialGradient></defs>"
    +"<rect width='640' height='800' fill='url(#g)'/>"
    +"<rect width='640' height='800' fill='url(#r)'/>"
    +"<circle cx='190' cy='620' r='230' fill='"+p[2]+"' opacity='.26'/>"
    +"<circle cx='470' cy='180' r='130' fill='"+p[3]+"' opacity='.22'/>"
    +"<circle cx='520' cy='640' r='92' fill='"+p[1]+"' opacity='.38'/>"
    +"<circle cx='120' cy='150' r='60' fill='"+p[2]+"' opacity='.3'/>"
    +"</svg>";
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}


const CARD_CSS=[
/* Masterpiece 070: identical sizing in preview and standalone delivery. */
'.cardScr,.cardScr::before,.cardScr::after,.cardScr *,.cardScr *::before,.cardScr *::after{box-sizing:border-box}',
'.cardScr{overflow-wrap:anywhere;min-width:0}',
'.cardScr{--ca:#7c5cff;--cb:#ff4d8d;--cbg:#120e20;--cink:#f2eeff;--cr:22px;--cts:1;--cglow:1;position:relative;flex:0 0 100%;width:100%;height:100%;overflow-y:auto;overflow-x:hidden;background:var(--cbg);background:radial-gradient(120% 80% at 50% -10%,color-mix(in srgb,var(--ca) 24%,var(--cbg)),var(--cbg) 62%);color:var(--cink);font-family:Manrope,system-ui,sans-serif;font-size:calc(13.5px*var(--cts));line-height:1.5;padding:calc(22px*var(--cts)) calc(18px*var(--cts)) calc(34px*var(--cts));display:flex;flex-direction:column;gap:calc(12px*var(--cts));scrollbar-width:thin;scrollbar-color:var(--ca) transparent}',
'.cardScr::-webkit-scrollbar{width:5px}.cardScr::-webkit-scrollbar-thumb{background:var(--ca);border-radius:9px}',
'.cardScr.csGrain::after{content:"";position:absolute;inset:0;z-index:5;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'120\' height=\'120\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.85\' numOctaves=\'2\'/%3E%3C/filter%3E%3Crect width=\'120\' height=\'120\' filter=\'url(%23n)\' opacity=\'.55\'/%3E%3C/svg%3E");opacity:.08;pointer-events:none;mix-blend-mode:overlay}',
'.csT{font:700 calc(12px*var(--cts)) Unbounded,system-ui;letter-spacing:.1em;text-transform:uppercase;color:var(--ca);margin-top:calc(14px*var(--cts))}',
'.csSub{opacity:.75;font-size:calc(12px*var(--cts))}',
'.cs.cover{justify-content:center;gap:calc(14px*var(--cts));padding-top:52px}',
'.cvRing{position:absolute;right:-70px;top:-70px;width:220px;height:220px;border-radius:50%;border:1.5px solid color-mix(in srgb,var(--ca) 45%,transparent);pointer-events:none;z-index:0}',
'.cvRing::after{content:"";position:absolute;inset:22px;border-radius:50%;border:1px dashed color-mix(in srgb,var(--cb) 45%,transparent)}',
'.cvAva{position:relative;z-index:1;width:calc(84px*var(--cts));height:calc(84px*var(--cts));border-radius:calc(var(--cr)*1.1);background:linear-gradient(135deg,var(--ca),var(--cb));display:grid;place-items:center;font:800 calc(28px*var(--cts)) Unbounded,system-ui;color:var(--ccta,#fff);flex:none;overflow:hidden}',
'.cvAva img{width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit}',
'.cardScr.csGlow .cvAva{box-shadow:0 0 calc(44px*var(--cglow)) color-mix(in srgb,var(--ca) 70%,transparent)}',
'.cover h4{position:relative;z-index:2;font:900 calc(23px*var(--cts))/1.15 Unbounded,system-ui;letter-spacing:-.01em}',
'.cvRole{position:relative;z-index:2;font-weight:700;font-size:calc(12.5px*var(--cts));color:var(--ca)}',
'.cvSlog{position:relative;z-index:2;font-size:calc(14px*var(--cts));opacity:.85;font-style:italic}',
'.cvHint{position:relative;z-index:2;margin-top:auto;align-self:flex-start;padding:7px 14px;border-radius:99px;border:1px solid color-mix(in srgb,var(--ca) 50%,transparent);font-size:calc(11px*var(--cts));font-weight:700;color:var(--ca)}',
'.cvBrand{position:absolute;top:16px;right:16px;z-index:3;font:700 8.5px Unbounded,system-ui;letter-spacing:.28em;opacity:.4}',
'.cvPhoto{position:absolute;inset:0;overflow:hidden;background:#0b0814}',
'.cvPhoto img{width:100%;height:100%;object-fit:cover;display:block}',
'.cvShade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,6,14,0) 55%,rgba(8,6,14,.38) 92%)}',
'.cvShadeFull{background:linear-gradient(180deg,rgba(8,6,14,.38) 0%,rgba(8,6,14,.02) 26%,rgba(8,6,14,.55) 66%,rgba(8,6,14,.88) 100%)}',
'.cvMono{width:100%;height:100%;display:grid;place-items:center;position:relative;overflow:hidden;background:linear-gradient(150deg,color-mix(in srgb,var(--ca) 78%,#0a0812) 0%,color-mix(in srgb,var(--cb) 60%,#0a0812) 80%)}',
'.cvMono b{position:relative;z-index:1;font:900 calc(64px*var(--cts)) Unbounded,Manrope,sans-serif;color:rgba(255,255,255,.94);letter-spacing:.02em}',
'.cvMono i{position:absolute;border:1.5px solid rgba(255,255,255,.16);border-radius:50%}',
'.cvMono i.r1{width:150%;aspect-ratio:1;top:-58%;left:-42%}',
'.cvMono i.r2{width:120%;aspect-ratio:1;bottom:-64%;right:-38%;border-style:dashed}',
'.cs.cover--full{padding:0;gap:0;justify-content:flex-start;align-items:stretch;text-align:left}',
'.cover--full .cvBody{position:relative;z-index:2;display:flex;flex-direction:column;gap:calc(10px*var(--cts));padding:calc(20px*var(--cts));margin-top:auto;width:100%}',
'.cover--full h4{font-size:calc(26px*var(--cts));text-shadow:0 2px 16px rgba(0,0,0,.55)}',
'.cover--full .cvRole{color:#fff;opacity:.9}',
'.cover--full .cvSlog{color:#fff;opacity:.82}',
'.cover--full .cvHint{border-color:rgba(255,255,255,.5);color:#fff}',
'.cover--full .cvMono b{font-size:calc(110px*var(--cts))}',
'.cs.cover--half{padding:0;gap:0;justify-content:flex-start;align-items:stretch;text-align:left}',
'.cover--half .cvTop{position:relative;height:46%;flex:none;overflow:hidden}',
'.cover--half .cvBottom{flex:1;display:flex;flex-direction:column;gap:calc(12px*var(--cts));padding:calc(18px*var(--cts));justify-content:center;min-height:0}',
'.cover--half .cvMono b{font-size:calc(54px*var(--cts))}',
'.cs.cover--split{padding:0;gap:0;justify-content:flex-start;align-items:stretch;text-align:left}',
'.cover--split .cvSide{position:relative;width:42%;flex:none;overflow:hidden}',
'.cover--split .cvMain{flex:1;display:flex;flex-direction:column;gap:calc(12px*var(--cts));padding:calc(18px*var(--cts));justify-content:center;min-width:0}',
'.cover--split h4{font-size:calc(19px*var(--cts))}',
'.cover--split .cvMono b{font-size:calc(38px*var(--cts))}',
'.cover--split .cvBrand{position:static;margin-bottom:calc(6px*var(--cts));opacity:.4}',
'.csChips{display:flex;flex-wrap:wrap;gap:6px}',
'.csChips i{font-style:normal;padding:4px 10px;border-radius:99px;border:1px solid color-mix(in srgb,var(--ca) 35%,transparent);font-size:calc(10.5px*var(--cts));font-weight:700}',
'.svRow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:calc(12px*var(--cts));border:1px solid color-mix(in srgb,var(--ca) 30%,transparent);border-radius:calc(var(--cr)*.65);background:rgba(255,255,255,.035)}',
'.svRow b{font-size:calc(12.5px*var(--cts))}',
'.svRow .svP{font:800 calc(13px*var(--cts)) Unbounded,system-ui;color:var(--ca);white-space:nowrap}',
'.csBtn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:calc(12px*var(--cts));border-radius:calc(var(--cr)*.65);background:linear-gradient(120deg,var(--ca),var(--cb));color:var(--ccta,#fff);font:800 calc(13px*var(--cts)) Manrope,system-ui;border:0;cursor:pointer;text-align:center;text-decoration:none}',
'.csBtn:active{transform:scale(.97)}',
'.cardScr.csGlow .csBtn{box-shadow:0 8px calc(26px*var(--cglow)) color-mix(in srgb,var(--ca) 45%,transparent)}',
'.csBtn.csGhost{background:transparent;border:1.5px solid color-mix(in srgb,var(--ca) 55%,transparent);color:var(--cink)}',
'.whyRow{display:flex;gap:10px;align-items:flex-start;font-size:calc(12.5px*var(--cts))}',
'.whyRow i{font-style:normal;color:var(--cb);font-weight:900}',
'.csRv{border-left:3px solid var(--ca);padding:2px 0 2px 12px;display:flex;flex-direction:column;gap:4px}',
'.csRv .csStars{color:var(--cb);letter-spacing:2px;font-size:calc(11px*var(--cts))}',
'.csRv p{font-size:calc(12px*var(--cts));opacity:.9}',
'.csRv small{opacity:.55;font-size:calc(10.5px*var(--cts))}',
'.csSample{display:inline-block;margin-top:2px;padding:2px 8px;border-radius:99px;border:1px solid color-mix(in srgb,var(--cb) 50%,transparent);font-size:calc(9px*var(--cts));letter-spacing:.08em;text-transform:uppercase;color:var(--cb);opacity:.9;align-self:flex-start}',
'.csEmptyRev{border:1.5px dashed color-mix(in srgb,var(--ca) 40%,transparent);border-radius:calc(var(--cr)*.65);padding:calc(14px*var(--cts));font-size:calc(12px*var(--cts));opacity:.8;line-height:1.55}',
'.prBig{font:900 calc(40px*var(--cts))/1 Unbounded,system-ui;background:linear-gradient(120deg,var(--ca),var(--cb));-webkit-background-clip:text;background-clip:text;color:transparent}',
'.prCode{align-self:flex-start;padding:7px 14px;border-radius:calc(var(--cr)*.5);border:1.5px dashed var(--cb);font:700 calc(13px*var(--cts)) "JetBrains Mono",monospace;color:var(--cb);letter-spacing:.12em}',
'.cardScr select,.cardScr input{width:100%;padding:calc(10px*var(--cts));border-radius:calc(var(--cr)*.5);border:1px solid color-mix(in srgb,var(--ca) 35%,transparent);background:rgba(0,0,0,.35);color:var(--cink);font:calc(12.5px*var(--cts)) Manrope,system-ui;color-scheme:dark;outline:none}',
'.bkT{display:flex;gap:6px;flex-wrap:wrap}',
'.csTm{padding:7px 12px;border-radius:calc(var(--cr)*.45);border:1px solid color-mix(in srgb,var(--ca) 35%,transparent);background:transparent;color:var(--cink);font:700 calc(11.5px*var(--cts)) "JetBrains Mono",monospace;cursor:pointer}',
'.csTm.csOn{background:var(--ca);border-color:var(--ca);color:var(--ccta,#fff)}',
'.bkMsg{font-size:calc(11.5px*var(--cts));font-weight:700;min-height:16px}',
'.bkMsg.csOk{color:#a3ff3f}.bkMsg.csWarn{color:#ffb020}',
'.chBtn{display:flex;align-items:center;gap:10px;padding:calc(12px*var(--cts));border-radius:calc(var(--cr)*.65);border:1px solid color-mix(in srgb,var(--ca) 35%,transparent);background:rgba(255,255,255,.035);color:var(--cink);font-weight:700;font-size:calc(12.5px*var(--cts));cursor:pointer;text-decoration:none}',
'.chBtn i{font-style:normal;font-size:16px}',
'.qrWrap{align-self:center;background:#fff;padding:12px;border-radius:calc(var(--cr)*.7)}',
'.qrWrap svg{width:150px;height:150px}',
'.qrUrl{text-align:center;font:600 calc(11.5px*var(--cts)) "JetBrains Mono",monospace;color:var(--ca);word-break:break-all}',
'.cs.single{display:block;overflow-y:auto}',
'.cs.single .csT:first-child{margin-top:0}',
'.cs.single .csSec{margin-bottom:calc(18px*var(--cts));display:flex;flex-direction:column;gap:calc(10px*var(--cts))}',
'.cs.single .cover{padding-top:8px}',
'.cs.single .cs.cover--half,.cs.single .cs.cover--split{min-height:calc(300px*var(--cts))}', 
/* Masterpiece 071: shared typography scale, no renderer or workflow changes. */
".cardScr{font-size:calc(15px*var(--cts));line-height:1.6}",
".cardScr p,.cardScr h4{margin:0}",
".cardScr .csT{font:800 calc(21px*var(--cts))/1.2 Manrope,system-ui,sans-serif;letter-spacing:-.025em;text-transform:none;color:var(--cink);margin-top:calc(10px*var(--cts))}",
".cardScr .csSub{font-size:calc(13px*var(--cts));line-height:1.5;opacity:.82}",
".cardScr .cover h4{font:800 calc(28px*var(--cts))/1.14 Manrope,system-ui,sans-serif;letter-spacing:-.035em;text-wrap:balance}",
".cardScr .cover--full h4{font-family:Unbounded,Manrope,system-ui,sans-serif;font-weight:700;font-size:calc(25px*var(--cts));letter-spacing:-.025em}",
".cardScr .cover--half h4{font-size:calc(26px*var(--cts))}",
".cardScr .cover--split h4{font-size:calc(21px*var(--cts));letter-spacing:-.025em}",
".cardScr .cvRole{font-size:calc(14px*var(--cts));line-height:1.4;font-weight:700}",
".cardScr .cvSlog{font-size:calc(15px*var(--cts));line-height:1.5;font-style:normal;text-wrap:pretty}",
".cardScr .cvHint{font-size:calc(12px*var(--cts));line-height:1.35}",
".cardScr .svRow{flex-wrap:wrap}",
".cardScr .svRow b{font-size:calc(14px*var(--cts));line-height:1.4;min-width:0;flex:1 1 7em}",
".cardScr .svRow .svP{font:700 calc(14px*var(--cts))/1.4 Manrope,system-ui,sans-serif;white-space:normal;max-width:100%;margin-left:auto;text-align:right;font-variant-numeric:tabular-nums}",
".cardScr .whyRow,.cardScr .csRv p{font-size:calc(14px*var(--cts));line-height:1.6}",
".cardScr .csRv small{font-size:calc(12px*var(--cts));line-height:1.4;opacity:.8}",
".cardScr .csBtn,.cardScr .chBtn{font-size:calc(14px*var(--cts));line-height:1.35;min-width:0}",
".cardScr select,.cardScr input{font-size:max(16px,calc(14px*var(--cts)));line-height:1.35}",
".cardScr .csTm,.cardScr .bkMsg{font-size:calc(13px*var(--cts));line-height:1.4}",
".cardScr .prBig{font-size:calc(36px*var(--cts));line-height:1.12;letter-spacing:-.035em}",
".cardScr .qrUrl{font-size:calc(13px*var(--cts));line-height:1.45}",
/* Masterpiece 072: isolated cover composition and content rhythm. */
".cardScr{--mp-space:clamp(16px,calc(22px*var(--cts)),30px);--mp-gap:calc(14px*var(--cts));gap:var(--mp-gap)}",
".cardScr:not(.single)>*{flex-shrink:0;min-width:0}",
".cardScr .cover{position:relative;display:flex;flex-direction:column;isolation:isolate;min-width:0;gap:var(--mp-gap);text-align:left}",
".cardScr:not(.single)>.cover{flex:none;min-height:100%}",
".cardScr .cover:not(.cover--full):not(.cover--half):not(.cover--split){justify-content:flex-start;padding:calc(var(--mp-space)*1.5) 0 var(--mp-space)}",
".cardScr .cover:not(.cover--full):not(.cover--half):not(.cover--split) .cvAva{margin-top:auto;margin-bottom:calc(6px*var(--cts))}",
".cardScr .cover:not(.cover--full):not(.cover--half):not(.cover--split) .cvHint{margin-top:calc(8px*var(--cts));margin-bottom:auto}",
".cardScr .cover .cvHint{max-width:100%;flex-shrink:0}",
".cardScr .cover .cvRing{z-index:-1;opacity:.65}",
".cardScr .cover--full{justify-content:flex-start;padding:0;gap:0;overflow:hidden;border-radius:var(--cr);background:var(--cbg)}",
".cardScr .cover--full .cvBody{flex:0 0 auto;margin-top:auto;padding:calc(var(--mp-space)*1.25) var(--mp-space) var(--mp-space);gap:calc(10px*var(--cts));background:linear-gradient(180deg,transparent,rgba(8,6,14,.80) 45%,rgba(8,6,14,.94))}",
".cardScr .cover--full .cvBody h4{color:#fff}",
".cardScr .cover--full .cvHint{margin-top:calc(8px*var(--cts))}",
".cardScr .cover--half{justify-content:flex-start;padding:0;gap:0;overflow:hidden;border-radius:var(--cr);border:1px solid color-mix(in srgb,var(--cink) 12%,transparent)}",
".cardScr .cover--half .cvTop{height:auto;min-height:140px;aspect-ratio:16/10;flex:0 0 auto;position:relative}",
".cardScr .cover--half .cvBottom{flex:1 0 auto;justify-content:center;padding:var(--mp-space);gap:calc(10px*var(--cts));min-height:0}",
".cardScr .cover--split{display:grid;grid-template-columns:minmax(0,39%) minmax(0,1fr);align-items:stretch;padding:0;gap:0;border-radius:var(--cr);overflow:hidden;border:1px solid color-mix(in srgb,var(--cink) 12%,transparent)}",
".cardScr .cover--split .cvSide{width:auto;min-width:0;min-height:100%;align-self:stretch}",
".cardScr .cover--split .cvMain{justify-content:center;min-width:0;padding:var(--mp-space) calc(var(--mp-space)*.75);gap:calc(10px*var(--cts))}",
".cardScr .cover--split .cvHint{margin-top:calc(8px*var(--cts));padding-inline:8px}",
".cardScr.single .csSec{gap:var(--mp-gap);margin-bottom:0;padding-block:var(--mp-space);border-bottom:1px solid color-mix(in srgb,var(--cink) 12%,transparent)}",
".cardScr.single .csSec:first-child{padding-top:0}",
".cardScr.single .csSec:last-child{border-bottom:0;padding-bottom:0}",
".cardScr.single .csSec[data-sec=cover]>.cover{min-height:calc(320px*var(--cts))}",
".cardScr.single .csSec[data-sec=cover]>.cover:not(.cover--full):not(.cover--half):not(.cover--split){padding-top:calc(var(--mp-space)*1.5)}",
".cardScr .svRow{align-items:baseline;padding:calc(var(--mp-space)*.7);gap:8px 12px}",
".cardScr .csRv{padding:calc(var(--mp-space)*.6);border-left-width:2px;gap:6px;background:color-mix(in srgb,var(--cink) 4%,transparent);border-radius:0 calc(var(--cr)*.55) calc(var(--cr)*.55) 0}",
".cardScr .qrWrap{max-width:100%;margin-block:var(--mp-gap);padding:12px}",
".cardScr .qrWrap svg{display:block;max-width:100%;height:auto}",
".cardScr .chBtn i,.cardScr .whyRow i{flex:none}",
".cardScr .csBtn,.cardScr .chBtn{min-height:44px}",
/* Masterpiece 073: theme identities, scoped to generated cards. */
".cardScr.mpTheme-aurora{background:radial-gradient(ellipse at 12% 0%,color-mix(in srgb,var(--ca) 27%,transparent),transparent 54%),radial-gradient(ellipse at 95% 93%,color-mix(in srgb,var(--cb) 12%,transparent),transparent 55%),var(--cbg)}",
".cardScr.mpTheme-aurora .svRow{background:linear-gradient(120deg,color-mix(in srgb,var(--ca) 9%,transparent),transparent);border-color:color-mix(in srgb,var(--ca) 25%,transparent)}",
".cardScr.mpTheme-aurora .cvRing{border-style:solid;transform:scale(1.15)}",
".cardScr.mpTheme-ocean{background:linear-gradient(165deg,color-mix(in srgb,var(--ca) 18%,var(--cbg)),var(--cbg) 48%)}",
".cardScr.mpTheme-ocean .csT{border-bottom:1px solid color-mix(in srgb,var(--ca) 28%,transparent);padding-bottom:10px}",
".cardScr.mpTheme-ocean .cvRing{border-radius:38%;transform:rotate(-18deg)}",
".cardScr.mpTheme-ocean .chBtn{background:color-mix(in srgb,var(--ca) 8%,var(--cbg))}",
".cardScr.mpTheme-rose{background:radial-gradient(ellipse at 90% 15%,color-mix(in srgb,var(--ca) 19%,var(--cbg)),var(--cbg) 67%)}",
".cardScr.mpTheme-rose .cover:not(.cover--full) h4,.cardScr.mpTheme-rose .csT{font-family:Georgia,'Times New Roman',serif;font-weight:600;letter-spacing:-.02em}",
".cardScr.mpTheme-rose .csRv{border-left:0;border-top:1px solid color-mix(in srgb,var(--ca) 45%,transparent);background:transparent}",
".cardScr.mpTheme-lime{background:linear-gradient(160deg,color-mix(in srgb,var(--ca) 7%,var(--cbg)),var(--cbg) 45%)}",
".cardScr.mpTheme-lime .csT{font-family:Manrope,system-ui,sans-serif;font-weight:800;letter-spacing:-.04em}",
".cardScr.mpTheme-lime .svRow{border-width:0 0 1px;border-radius:0;background:transparent}",
".cardScr.mpTheme-lime .csBtn:not(.csGhost){background:var(--ca);color:var(--cbg);border:1px solid var(--ca)}",
".cardScr.mpTheme-sand{background:radial-gradient(ellipse at 20% 12%,color-mix(in srgb,var(--ca) 12%,var(--cbg)),var(--cbg) 72%)}",
".cardScr.mpTheme-sand .cover:not(.cover--full) h4,.cardScr.mpTheme-sand .csT{font-family:Georgia,'Times New Roman',serif;font-weight:600}",
".cardScr.mpTheme-sand .svRow,.cardScr.mpTheme-sand .chBtn{background:color-mix(in srgb,var(--cb) 5%,var(--cbg));border-color:color-mix(in srgb,var(--ca) 22%,transparent)}",
".cardScr.mpTheme-midnight{background:linear-gradient(180deg,color-mix(in srgb,var(--ca) 10%,var(--cbg)),var(--cbg) 36%)}",
".cardScr.mpTheme-midnight .csT{letter-spacing:.02em;border-left:2px solid var(--ca);padding-left:12px}",
".cardScr.mpTheme-midnight .svRow{background:transparent;border-color:color-mix(in srgb,var(--ca) 20%,transparent)}",
".cardScr.mpTheme-noir{background:linear-gradient(155deg,color-mix(in srgb,var(--cink) 4%,var(--cbg)),var(--cbg) 50%)}",
".cardScr.mpTheme-noir .cover:not(.cover--full) h4,.cardScr.mpTheme-noir .csT{font-family:Georgia,'Times New Roman',serif;font-weight:500;letter-spacing:-.025em}",
".cardScr.mpTheme-noir .cvBrand{letter-spacing:.35em;opacity:.72}",
".cardScr.mpTheme-noir .svRow{border:0;border-bottom:1px solid color-mix(in srgb,var(--ca) 35%,transparent);border-radius:0;background:transparent;padding-inline:0}",
".cardScr.mpTheme-noir .csBtn:not(.csGhost){background:var(--ca);color:var(--cbg);border:1px solid var(--ca)}",
".cardScr.mpTheme-noir .cvRing{border-style:double;opacity:.4}",
".cardScr.mpTheme-atelier{background:radial-gradient(ellipse at 10% 5%,color-mix(in srgb,var(--ca) 15%,var(--cbg)),transparent 65%),linear-gradient(155deg,var(--cbg),color-mix(in srgb,var(--ca) 6%,var(--cbg)))}",
".cardScr.mpTheme-atelier .svRow,.cardScr.mpTheme-atelier .chBtn{background:linear-gradient(145deg,color-mix(in srgb,var(--cink) 8%,transparent),color-mix(in srgb,var(--cink) 2%,transparent));border-color:color-mix(in srgb,var(--cink) 15%,transparent);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--cink) 9%,transparent)}",
".cardScr.mpTheme-atelier .cvAva{border:1px solid color-mix(in srgb,var(--cink) 45%,transparent)}",
".cardScr.mpTheme-atelier .csT{font-weight:700;letter-spacing:-.035em}",
".cardScr.mpTheme-atelier .csBtn:not(.csGhost){background:linear-gradient(125deg,var(--ca),var(--cb));color:var(--cbg)}",
".cardScr.mpTheme-cedar{background:radial-gradient(ellipse at 100% 5%,color-mix(in srgb,var(--ca) 12%,var(--cbg)),transparent 65%),var(--cbg)}",
".cardScr.mpTheme-cedar .cover:not(.cover--full) h4,.cardScr.mpTheme-cedar .csT{font-family:Georgia,'Times New Roman',serif;font-weight:600;letter-spacing:-.015em}",
".cardScr.mpTheme-cedar .cvRing{border-radius:38% 62% 56% 44%;transform:rotate(25deg);opacity:.4}",
".cardScr.mpTheme-cedar .svRow,.cardScr.mpTheme-cedar .chBtn{border-color:color-mix(in srgb,var(--ca) 22%,transparent);background:color-mix(in srgb,var(--ca) 5%,var(--cbg))}",
".cardScr.mpTheme-cedar .csBtn:not(.csGhost){background:var(--ca);color:var(--cbg)}",
/* Masterpiece 074: Hybrid card architecture; Board 019 / Ecosystem. */
".cardScr.mpHybrid{scroll-padding-top:12px}",
".cardScr.mpHybrid .csSec[data-sec=cover]>.cover{min-height:0}",
".cardScr.mpHybrid .csSec[data-sec=cover]>.cover:not(.cover--full):not(.cover--half):not(.cover--split){padding:calc(var(--mp-space)*1.25) 0 8px;gap:10px}",
".cardScr.mpHybrid .cover .cvHint{display:none}",
".cardScr.mpHybrid .cover--full{min-height:240px!important}",
".cardScr.mpHybrid .cover--half .cvTop{min-height:100px;aspect-ratio:2/1}",
".cardScr.mpHybrid .cover--split{min-height:200px!important}",
".cardScr.mpHybrid .mpHybridNav{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:stretch}",
".cardScr.mpHybrid .mpHybridNav button{flex:1 1 105px;min-height:44px;min-width:0;padding:9px 10px;border:1px solid color-mix(in srgb,var(--ca) 35%,transparent);border-radius:calc(var(--cr)*.55);background:color-mix(in srgb,var(--cink) 5%,transparent);color:var(--cink);font:700 calc(12px*var(--cts))/1.3 Manrope,system-ui,sans-serif;cursor:pointer;text-align:center;overflow-wrap:anywhere}",
".cardScr.mpHybrid .mpHybridNav button[data-go=contacts],.cardScr.mpHybrid .mpHybridNav button[data-go=book]{border-color:var(--ca);background:color-mix(in srgb,var(--ca) 16%,var(--cbg))}",
".cardScr.mpHybrid .mpHybridNav button:focus-visible{outline:2px solid var(--cink);outline-offset:2px}",
".cardScr.mpHybrid .csSec{scroll-margin-top:12px}"
].join('\n');

// QRCode for JavaScript, copyright (c) 2009 Kazuhiko Arase, MIT license (https://opensource.org/licenses/MIT).
const FoundationQR=(()=>{const modules={'./QR8bitByte':function(module,exports,require){
var QRMode = require('./QRMode');

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},
	
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

module.exports = QR8bitByte;

},'./QRBitBuffer':function(module,exports,require){
function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}

QRBitBuffer.prototype = {

	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},
	
	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},
	
	getLengthInBits : function() {
		return this.length;
	},
	
	putBit : function(bit) {
	
		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}
	
		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}
	
		this.length++;
	}
};

module.exports = QRBitBuffer;

},'./QRErrorCorrectLevel':function(module,exports,require){
module.exports = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};


},'./QRMaskPattern':function(module,exports,require){
module.exports = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};

},'./QRMath':function(module,exports,require){
var QRMath = {

	glog : function(n) {
	
		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}
		
		return QRMath.LOG_TABLE[n];
	},
	
	gexp : function(n) {
	
		while (n < 0) {
			n += 255;
		}
	
		while (n >= 256) {
			n -= 255;
		}
	
		return QRMath.EXP_TABLE[n];
	},
	
	EXP_TABLE : new Array(256),
	
	LOG_TABLE : new Array(256)

};
	
for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}

module.exports = QRMath;

},'./QRMode':function(module,exports,require){
module.exports = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};

},'./QRPolynomial':function(module,exports,require){
var QRMath = require('./QRMath');

function QRPolynomial(num, shift) {
	if (num.length === undefined) {
		throw new Error(num.length + "/" + shift);
	}

	var offset = 0;

	while (offset < num.length && num[offset] === 0) {
		offset++;
	}

	this.num = new Array(num.length - offset + shift);
	for (var i = 0; i < num.length - offset; i++) {
		this.num[i] = num[i + offset];
	}
}

QRPolynomial.prototype = {

	get : function(index) {
		return this.num[index];
	},
	
	getLength : function() {
		return this.num.length;
	},
	
	multiply : function(e) {
	
		var num = new Array(this.getLength() + e.getLength() - 1);
	
		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}
	
		return new QRPolynomial(num, 0);
	},
	
	mod : function(e) {
	
		if (this.getLength() - e.getLength() < 0) {
			return this;
		}
	
		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );
	
		var num = new Array(this.getLength() );
		
		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}
		
		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}
	
		// recursive call
		return new QRPolynomial(num, 0).mod(e);
	}
};

module.exports = QRPolynomial;

},'./QRRSBlock':function(module,exports,require){
var QRErrorCorrectLevel = require('./QRErrorCorrectLevel');

function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
}

QRRSBlock.RS_BLOCK_TABLE = [

	// L
	// M
	// Q
	// H

	// 1
	[1, 26, 19],
	[1, 26, 16],
	[1, 26, 13],
	[1, 26, 9],
	
	// 2
	[1, 44, 34],
	[1, 44, 28],
	[1, 44, 22],
	[1, 44, 16],

	// 3
	[1, 70, 55],
	[1, 70, 44],
	[2, 35, 17],
	[2, 35, 13],

	// 4		
	[1, 100, 80],
	[2, 50, 32],
	[2, 50, 24],
	[4, 25, 9],
	
	// 5
	[1, 134, 108],
	[2, 67, 43],
	[2, 33, 15, 2, 34, 16],
	[2, 33, 11, 2, 34, 12],
	
	// 6
	[2, 86, 68],
	[4, 43, 27],
	[4, 43, 19],
	[4, 43, 15],
	
	// 7		
	[2, 98, 78],
	[4, 49, 31],
	[2, 32, 14, 4, 33, 15],
	[4, 39, 13, 1, 40, 14],
	
	// 8
	[2, 121, 97],
	[2, 60, 38, 2, 61, 39],
	[4, 40, 18, 2, 41, 19],
	[4, 40, 14, 2, 41, 15],
	
	// 9
	[2, 146, 116],
	[3, 58, 36, 2, 59, 37],
	[4, 36, 16, 4, 37, 17],
	[4, 36, 12, 4, 37, 13],
	
	// 10		
	[2, 86, 68, 2, 87, 69],
	[4, 69, 43, 1, 70, 44],
	[6, 43, 19, 2, 44, 20],
	[6, 43, 15, 2, 44, 16],

	// 11
	[4, 101, 81],
	[1, 80, 50, 4, 81, 51],
	[4, 50, 22, 4, 51, 23],
	[3, 36, 12, 8, 37, 13],

	// 12
	[2, 116, 92, 2, 117, 93],
	[6, 58, 36, 2, 59, 37],
	[4, 46, 20, 6, 47, 21],
	[7, 42, 14, 4, 43, 15],

	// 13
	[4, 133, 107],
	[8, 59, 37, 1, 60, 38],
	[8, 44, 20, 4, 45, 21],
	[12, 33, 11, 4, 34, 12],

	// 14
	[3, 145, 115, 1, 146, 116],
	[4, 64, 40, 5, 65, 41],
	[11, 36, 16, 5, 37, 17],
	[11, 36, 12, 5, 37, 13],

	// 15
	[5, 109, 87, 1, 110, 88],
	[5, 65, 41, 5, 66, 42],
	[5, 54, 24, 7, 55, 25],
	[11, 36, 12],

	// 16
	[5, 122, 98, 1, 123, 99],
	[7, 73, 45, 3, 74, 46],
	[15, 43, 19, 2, 44, 20],
	[3, 45, 15, 13, 46, 16],

	// 17
	[1, 135, 107, 5, 136, 108],
	[10, 74, 46, 1, 75, 47],
	[1, 50, 22, 15, 51, 23],
	[2, 42, 14, 17, 43, 15],

	// 18
	[5, 150, 120, 1, 151, 121],
	[9, 69, 43, 4, 70, 44],
	[17, 50, 22, 1, 51, 23],
	[2, 42, 14, 19, 43, 15],

	// 19
	[3, 141, 113, 4, 142, 114],
	[3, 70, 44, 11, 71, 45],
	[17, 47, 21, 4, 48, 22],
	[9, 39, 13, 16, 40, 14],

	// 20
	[3, 135, 107, 5, 136, 108],
	[3, 67, 41, 13, 68, 42],
	[15, 54, 24, 5, 55, 25],
	[15, 43, 15, 10, 44, 16],

	// 21
	[4, 144, 116, 4, 145, 117],
	[17, 68, 42],
	[17, 50, 22, 6, 51, 23],
	[19, 46, 16, 6, 47, 17],

	// 22
	[2, 139, 111, 7, 140, 112],
	[17, 74, 46],
	[7, 54, 24, 16, 55, 25],
	[34, 37, 13],

	// 23
	[4, 151, 121, 5, 152, 122],
	[4, 75, 47, 14, 76, 48],
	[11, 54, 24, 14, 55, 25],
	[16, 45, 15, 14, 46, 16],

	// 24
	[6, 147, 117, 4, 148, 118],
	[6, 73, 45, 14, 74, 46],
	[11, 54, 24, 16, 55, 25],
	[30, 46, 16, 2, 47, 17],

	// 25
	[8, 132, 106, 4, 133, 107],
	[8, 75, 47, 13, 76, 48],
	[7, 54, 24, 22, 55, 25],
	[22, 45, 15, 13, 46, 16],

	// 26
	[10, 142, 114, 2, 143, 115],
	[19, 74, 46, 4, 75, 47],
	[28, 50, 22, 6, 51, 23],
	[33, 46, 16, 4, 47, 17],

	// 27
	[8, 152, 122, 4, 153, 123],
	[22, 73, 45, 3, 74, 46],
	[8, 53, 23, 26, 54, 24],
	[12, 45, 15, 28, 46, 16],

	// 28
	[3, 147, 117, 10, 148, 118],
	[3, 73, 45, 23, 74, 46],
	[4, 54, 24, 31, 55, 25],
	[11, 45, 15, 31, 46, 16],

	// 29
	[7, 146, 116, 7, 147, 117],
	[21, 73, 45, 7, 74, 46],
	[1, 53, 23, 37, 54, 24],
	[19, 45, 15, 26, 46, 16],

	// 30
	[5, 145, 115, 10, 146, 116],
	[19, 75, 47, 10, 76, 48],
	[15, 54, 24, 25, 55, 25],
	[23, 45, 15, 25, 46, 16],

	// 31
	[13, 145, 115, 3, 146, 116],
	[2, 74, 46, 29, 75, 47],
	[42, 54, 24, 1, 55, 25],
	[23, 45, 15, 28, 46, 16],

	// 32
	[17, 145, 115],
	[10, 74, 46, 23, 75, 47],
	[10, 54, 24, 35, 55, 25],
	[19, 45, 15, 35, 46, 16],

	// 33
	[17, 145, 115, 1, 146, 116],
	[14, 74, 46, 21, 75, 47],
	[29, 54, 24, 19, 55, 25],
	[11, 45, 15, 46, 46, 16],

	// 34
	[13, 145, 115, 6, 146, 116],
	[14, 74, 46, 23, 75, 47],
	[44, 54, 24, 7, 55, 25],
	[59, 46, 16, 1, 47, 17],

	// 35
	[12, 151, 121, 7, 152, 122],
	[12, 75, 47, 26, 76, 48],
	[39, 54, 24, 14, 55, 25],
	[22, 45, 15, 41, 46, 16],

	// 36
	[6, 151, 121, 14, 152, 122],
	[6, 75, 47, 34, 76, 48],
	[46, 54, 24, 10, 55, 25],
	[2, 45, 15, 64, 46, 16],

	// 37
	[17, 152, 122, 4, 153, 123],
	[29, 74, 46, 14, 75, 47],
	[49, 54, 24, 10, 55, 25],
	[24, 45, 15, 46, 46, 16],

	// 38
	[4, 152, 122, 18, 153, 123],
	[13, 74, 46, 32, 75, 47],
	[48, 54, 24, 14, 55, 25],
	[42, 45, 15, 32, 46, 16],

	// 39
	[20, 147, 117, 4, 148, 118],
	[40, 75, 47, 7, 76, 48],
	[43, 54, 24, 22, 55, 25],
	[10, 45, 15, 67, 46, 16],

	// 40
	[19, 148, 118, 6, 149, 119],
	[18, 75, 47, 31, 76, 48],
	[34, 54, 24, 34, 55, 25],
	[20, 45, 15, 61, 46, 16]
];

QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
	
	var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
	
	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}

	var length = rsBlock.length / 3;
	
	var list = [];
	
	for (var i = 0; i < length; i++) {

		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];

		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );	
		}
	}
	
	return list;
};

QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {

	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};

module.exports = QRRSBlock;

},'./QRUtil':function(module,exports,require){
var QRMode = require('./QRMode');
var QRPolynomial = require('./QRPolynomial');
var QRMath = require('./QRMath');
var QRMaskPattern = require('./QRMaskPattern');

var QRUtil = {

    PATTERN_POSITION_TABLE : [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],        
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
    ],

    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),

    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );    
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },

    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );    
        }
        return (data << 12) | d;
    },

    getBCHDigit : function(data) {

        var digit = 0;

        while (data !== 0) {
            digit++;
            data >>>= 1;
        }

        return digit;
    },

    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },

    getMask : function(maskPattern, i, j) {
        
        switch (maskPattern) {
            
        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;

        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },

    getErrorCorrectPolynomial : function(errorCorrectLength) {

        var a = new QRPolynomial([1], 0);

        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }

        return a;
    },

    getLengthInBits : function(mode, type) {

        if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }

        } else {
            throw new Error("type:" + type);
        }
    },

    getLostPoint : function(qrCode) {
        
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0; 
        var col = 0;

        
        // LEVEL1
        
        for (row = 0; row < moduleCount; row++) {

            for (col = 0; col < moduleCount; col++) {

                var sameCount = 0;
                var dark = qrCode.isDark(row, col);

                for (var r = -1; r <= 1; r++) {

                    if (row + r < 0 || moduleCount <= row + r) {
                        continue;
                    }

                    for (var c = -1; c <= 1; c++) {

                        if (col + c < 0 || moduleCount <= col + c) {
                            continue;
                        }

                        if (r === 0 && c === 0) {
                            continue;
                        }

                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }

                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }

        // LEVEL2

        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }

        // LEVEL3

        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) && 
                        !qrCode.isDark(row, col + 1) && 
                         qrCode.isDark(row, col + 2) && 
                         qrCode.isDark(row, col + 3) && 
                         qrCode.isDark(row, col + 4) && 
                        !qrCode.isDark(row, col + 5) && 
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }

        // LEVEL4
        
        var darkCount = 0;

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
                    darkCount++;
                }
            }
        }
        
        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;

        return lostPoint;       
    }

};

module.exports = QRUtil;

},'./index':function(module,exports,require){
//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of 
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
// Modified to work in node for this project (and some refactoring)
//---------------------------------------------------------------------

var QR8bitByte = require('./QR8bitByte');
var QRUtil = require('./QRUtil');
var QRPolynomial = require('./QRPolynomial');
var QRRSBlock = require('./QRRSBlock');
var QRBitBuffer = require('./QRBitBuffer');

function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}

QRCode.prototype = {
	
	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},
	
	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},

	getModuleCount : function() {
		return this.moduleCount;
	},
	
	make : function() {
		// Calculate automatically typeNumber if provided is < 1
		if (this.typeNumber < 1 ){
			var typeNumber = 1;
			for (typeNumber = 1; typeNumber < 40; typeNumber++) {
				var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);

				var buffer = new QRBitBuffer();
				var totalDataCount = 0;
				for (var i = 0; i < rsBlocks.length; i++) {
					totalDataCount += rsBlocks[i].dataCount;
				}

				for (var x = 0; x < this.dataList.length; x++) {
					var data = this.dataList[x];
					buffer.put(data.mode, 4);
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},
	
	makeImpl : function(test, maskPattern) {
		
		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);
		
		for (var row = 0; row < this.moduleCount; row++) {
			
			this.modules[row] = new Array(this.moduleCount);
			
			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;//(col + row) % 3;
			}
		}
	
		this.setupPositionProbePattern(0, 0);
		this.setupPositionProbePattern(this.moduleCount - 7, 0);
		this.setupPositionProbePattern(0, this.moduleCount - 7);
		this.setupPositionAdjustPattern();
		this.setupTimingPattern();
		this.setupTypeInfo(test, maskPattern);
		
		if (this.typeNumber >= 7) {
			this.setupTypeNumber(test);
		}
	
		if (this.dataCache === null) {
			this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
		}
	
		this.mapData(this.dataCache, maskPattern);
	},

	setupPositionProbePattern : function(row, col)  {
		
		for (var r = -1; r <= 7; r++) {
			
			if (row + r <= -1 || this.moduleCount <= row + r) continue;
			
			for (var c = -1; c <= 7; c++) {
				
				if (col + c <= -1 || this.moduleCount <= col + c) continue;
				
				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) || 
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) || 
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}		
		}		
	},
	
	getBestMaskPattern : function() {
	
		var minLostPoint = 0;
		var pattern = 0;
	
		for (var i = 0; i < 8; i++) {
			
			this.makeImpl(true, i);
	
			var lostPoint = QRUtil.getLostPoint(this);
	
			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}
	
		return pattern;
	},
	
	createMovieClip : function(target_mc, instance_name, depth) {
	
		var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
		var cs = 1;
	
		this.make();

		for (var row = 0; row < this.modules.length; row++) {
			
			var y = row * cs;
			
			for (var col = 0; col < this.modules[row].length; col++) {
	
				var x = col * cs;
				var dark = this.modules[row][col];
			
				if (dark) {
					qr_mc.beginFill(0, 100);
					qr_mc.moveTo(x, y);
					qr_mc.lineTo(x + cs, y);
					qr_mc.lineTo(x + cs, y + cs);
					qr_mc.lineTo(x, y + cs);
					qr_mc.endFill();
				}
			}
		}
		
		return qr_mc;
	},

	setupTimingPattern : function() {
		
		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}
	
		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},
	
	setupPositionAdjustPattern : function() {
	
		var pos = QRUtil.getPatternPosition(this.typeNumber);
		
		for (var i = 0; i < pos.length; i++) {
		
			for (var j = 0; j < pos.length; j++) {
			
				var row = pos[i];
				var col = pos[j];
				
				if (this.modules[row][col] !== null) {
					continue;
				}
				
				for (var r = -2; r <= 2; r++) {
				
					for (var c = -2; c <= 2; c++) {
					
						if (Math.abs(r) === 2 || 
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},
	
	setupTypeNumber : function(test) {
	
		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
	
		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}
	
		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},
	
	setupTypeInfo : function(test, maskPattern) {
	
		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
	
		// vertical		
		for (var v = 0; v < 15; v++) {
	
			mod = (!test && ( (bits >> v) & 1) === 1);
	
			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}
	
		// horizontal
		for (var h = 0; h < 15; h++) {
	
			mod = (!test && ( (bits >> h) & 1) === 1);
			
			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}
	
		// fixed module
		this.modules[this.moduleCount - 8][8] = (!test);
	
	},
	
	mapData : function(data, maskPattern) {
		
		var inc = -1;
		var row = this.moduleCount - 1;
		var bitIndex = 7;
		var byteIndex = 0;
		
		for (var col = this.moduleCount - 1; col > 0; col -= 2) {
	
			if (col === 6) col--;
	
			while (true) {
	
				for (var c = 0; c < 2; c++) {
					
					if (this.modules[row][col - c] === null) {
						
						var dark = false;
	
						if (byteIndex < data.length) {
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
						}
	
						var mask = QRUtil.getMask(maskPattern, row, col - c);
	
						if (mask) {
							dark = !dark;
						}
						
						this.modules[row][col - c] = dark;
						bitIndex--;
	
						if (bitIndex === -1) {
							byteIndex++;
							bitIndex = 7;
						}
					}
				}
								
				row += inc;
	
				if (row < 0 || this.moduleCount <= row) {
					row -= inc;
					inc = -inc;
					break;
				}
			}
		}
		
	}

};

QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;

QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
	
	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
	
	var buffer = new QRBitBuffer();
	
	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}

	// calc num max data.
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}

	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" + 
            buffer.getLengthInBits() + 
            ">" +  
            totalDataCount * 8 + 
            ")");
	}

	// end code
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}

	// padding
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}

	// padding
	while (true) {
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD0, 8);
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD1, 8);
	}

	return QRCode.createBytes(buffer, rsBlocks);
};

QRCode.createBytes = function(buffer, rsBlocks) {

	var offset = 0;
	
	var maxDcCount = 0;
	var maxEcCount = 0;
	
	var dcdata = new Array(rsBlocks.length);
	var ecdata = new Array(rsBlocks.length);
	
	for (var r = 0; r < rsBlocks.length; r++) {

		var dcCount = rsBlocks[r].dataCount;
		var ecCount = rsBlocks[r].totalCount - dcCount;

		maxDcCount = Math.max(maxDcCount, dcCount);
		maxEcCount = Math.max(maxEcCount, ecCount);
		
		dcdata[r] = new Array(dcCount);
		
		for (var i = 0; i < dcdata[r].length; i++) {
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;
		
		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);

		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
		}

	}
	
	var totalCodeCount = 0;
	for (var y = 0; y < rsBlocks.length; y++) {
		totalCodeCount += rsBlocks[y].totalCount;
	}

	var data = new Array(totalCodeCount);
	var index = 0;

	for (var z = 0; z < maxDcCount; z++) {
		for (var s = 0; s < rsBlocks.length; s++) {
			if (z < dcdata[s].length) {
				data[index++] = dcdata[s][z];
			}
		}
	}

	for (var xx = 0; xx < maxEcCount; xx++) {
		for (var t = 0; t < rsBlocks.length; t++) {
			if (xx < ecdata[t].length) {
				data[index++] = ecdata[t][xx];
			}
		}
	}

	return data;

};

module.exports = QRCode;

}}, cache={};function req(k){if(cache[k])return cache[k].exports;const m={exports:{}};cache[k]=m;modules[k](m,m.exports,req);return m.exports}return req('./index')})();
function qrSvg(text){
  try{let t=String(text||'').trim();if(!t)return '<span style="color:#222">Нет ссылки</span>';if(!/^[a-z][a-z0-9+.-]*:/i.test(t))t='https://'+t;const u=new URL(t);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error('URL');const q=new FoundationQR(-1,1);q.addData(u.href);q.make();const n=q.getModuleCount();let path='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z';return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges" role="img" aria-label="QR-код указанной ссылки"><rect width="100%" height="100%" fill="white"/><path fill="black" d="'+path+'"/></svg>'}catch(e){return '<span style="color:#222">Ссылка некорректна или слишком длинная</span>'}
}
function safeHttp(s){try{const u=new URL(String(s||'').trim());return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch(e){return ''}}
function parseCh(ch){
  ch=String(ch||'').trim();if(!ch)return null;
  if(/^@[a-zA-Z0-9_]{3,32}$/.test(ch))return{ico:'✈️',label:'Telegram · '+ch,href:'https://t.me/'+ch.slice(1),kind:'telegram'};
  if(/^[+\d\s().-]+$/.test(ch)){let digits=ch.replace(/\D/g,'');if(digits.length===11&&digits[0]==='8')digits='7'+digits.slice(1);if(digits.length>=10&&digits.length<=15)return{ico:'💬',label:'WhatsApp · '+ch,href:'https://wa.me/'+digits,kind:'phone',value:'+'+digits};}
  if(/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(ch)&&!/[?&#:]/.test(ch))return{ico:'✉️',label:ch,href:'mailto:'+ch,kind:'email',value:ch};
  const u=safeHttp(ch);if(u)return{ico:'🔗',label:ch.replace(/^https?:\/\//,''),href:u,kind:'url'};
  return{ico:'💬',label:ch,href:null};
}
function vcardText(d){
  const val=v=>String(v||'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
  const lines=['BEGIN:VCARD','VERSION:3.0','FN:'+val(d.name),'N:'+val(d.name)+';;;;','TITLE:'+val(d.role),'NOTE:'+val(d.about||d.slogan)];
  const seen=new Set();[d.ch1,d.ch2].forEach(ch=>{const c=parseCh(ch);if(!c||!c.href||seen.has(c.href))return;seen.add(c.href);if(c.kind==='phone')lines.push('TEL;TYPE=CELL:'+c.value);else if(c.kind==='email')lines.push('EMAIL;TYPE=INTERNET:'+val(c.value));else if(c.kind==='telegram'||c.kind==='url')lines.push('URL:'+val(c.href));});
  if(safeHttp(d.link))lines.push('URL:'+val(safeHttp(d.link)));
  if(d.photo&&d.photo.indexOf('data:image')===0){const m=d.photo.match(/^data:image\/(png|jpeg|jpg);base64,([A-Za-z0-9+/=]+)$/);if(m)lines.push('PHOTO;ENCODING=b;TYPE:'+(m[1].toLowerCase()==='jpg'?'JPEG':m[1].toUpperCase())+':'+m[2]);}
  lines.push('END:VCARD');return lines.join('\r\n')+'\r\n';
}
function servicesOf(d){
  const s=[];
  if(d.s1)s.push({n:d.s1,p:Number(d.p1)||0});
  if(d.s2)s.push({n:d.s2,p:Number(d.p2)||0});
  if(!s.length)s.push({n:'Консультация',p:0});
  return s;
}
function coverHtml(d){
  const mode=(d.cover&&COVERS[d.cover])?d.cover:'ava';
  const brand='<span class="cvBrand">MODENNA</span>';
  const hint='<div class="cvHint">'+((d.fmt==='single'||d.fmt==='hybrid')?'листайте вниз ↓':'листайте →')+'</div>';
  const nameH='<h4>'+esc(d.name||'Ваше имя')+'</h4>';
  const role='<p class="cvRole">'+esc(d.role||'Кто вы · город')+'</p>';
  const slog=d.slogan?'<p class="cvSlog">«'+esc(d.slogan)+'»</p>':'';
  if(mode==='ava'){
    const ava=d.photo
      ?'<div class="cvAva"><img src="'+d.photo+'" alt=""></div>'
      :'<div class="cvAva">'+esc(initials(d.name))+'</div>';
    return '<div class="cs cover"><div class="cvRing"></div>'+brand+ava+nameH+role+slog+hint+'</div>';
  }
  const shadeCls='cvShade'+(mode==='full'?' cvShadeFull':'');
  const photoBlock=d.photo
    ?'<div class="cvPhoto"><img src="'+d.photo+'" alt=""><i class="'+shadeCls+'"></i></div>'
    :'<div class="cvPhoto"><div class="cvMono"><b>'+esc(initials(d.name))+'</b><i class="r1"></i><i class="r2"></i></div><i class="'+shadeCls+'"></i></div>';
  if(mode==='full'){
    return '<div class="cs cover cover--full">'+photoBlock+brand+'<div class="cvBody">'+nameH+role+slog+hint+'</div></div>';
  }
  if(mode==='half'){
    return '<div class="cs cover cover--half"><div class="cvTop">'+photoBlock+brand+'</div><div class="cvBottom">'+nameH+role+slog+hint+'</div></div>';
  }
  return '<div class="cs cover cover--split"><div class="cvSide">'+photoBlock+'</div><div class="cvMain">'+brand+nameH+role+slog+hint+'</div></div>';
}
function screenHtml(id,d){
  const sv=servicesOf(d);let mods=(d.modules&&d.modules.length?d.modules:ALLMODS).filter(m=>MODS[m]);
  if(d.maxScreens)mods=mods.slice(0,d.maxScreens);
  const goTarget=mods.includes('book')?'book':mods.includes('contacts')?'contacts':'';
  const cta=(book,contact,ghost=false)=>goTarget?'<button class="csBtn'+(ghost?' csGhost':'')+'" type="button" data-go="'+goTarget+'">'+(goTarget==='book'?book:contact)+' →</button>':'';
  if(id==='cover')return coverHtml(d);
  if(id==='about')return '<div class="csT">Обо мне</div><p>'+esc(d.about||'Историю о вас оператор напишет из брифа: чем вы полезны, как работаете и почему вам можно доверять. Коротко, по делу, без штампов.')+'</p><div class="csChips">'+String(d.role||'').split('·').map(x=>x.trim()).filter(Boolean).map(x=>'<i>'+esc(x)+'</i>').join('')+'</div>'+cta('Запросить запись','Связаться',true);
  if(id==='services')return '<div class="csT">Услуги</div>'+sv.map(s=>'<div class="svRow"><b>'+esc(s.n)+'</b><span class="svP">'+(s.p?rub(s.p):'по запросу')+'</span></div>').join('')+'<p class="csSub">Точный расчёт — после короткого разговора.</p>'+cta('Выбрать и запросить запись','Уточнить услуги');
  if(id==='why')return '<div class="csT">Почему я</div>'+((d.slogan||d.about)?'<div class="whyRow"><i>✦</i><span>'+esc(d.slogan||d.about)+'</span></div>':'<div class="csEmptyRev">Преимущества пока не указаны.</div>')+cta('Запросить запись','Связаться',true);
  if(id==='reviews'){
    const rv=(d.reviews||[]).filter(x=>x&&(x.n||x.t));
    if(!rv.length)return '<div class="csT">Отзывы</div><div class="csEmptyRev">Здесь появятся отзывы ваших клиентов — настоящие, с именами. Завод не выдумывает отзывы: раздел включится, когда оператор добавит первый реальный.</div>';
    return '<div class="csT">Отзывы</div>'+rv.map(r=>'<div class="csRv"><span class="csStars">'+(d.sampleReviews?'★★★★★':'Отзыв')+'</span><p>«'+esc(r.t)+'»</p><small>'+esc(r.n)+'</small>'+(d.sampleReviews?'<span class="csSample">образец</span>':'')+'</div>').join('');
  }
  if(id==='promo')return '<div class="csT">Акция</div><div class="prBig">'+esc(d.promoBig||'Акция')+'</div><p>'+esc(d.promo||'Условия акции оператор добавит перед публикацией — конкретные и честные.')+'</p>'+cta('Запросить запись','Уточнить условия');
  if(id==='book'){
    const now=new Date(),next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
    const isoLocal=x=>[x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-');
    const today=isoLocal(now),tomorrow=isoLocal(next);
    return '<div class="csT">Запись</div><p class="csSub">Выберите услугу, желаемые дату и время. Время предварительное; запись подтверждает владелец.</p>'+
      '<select class="bkS">'+sv.map(s=>'<option>'+esc(s.n)+(s.p?' · '+rub(s.p):'')+'</option>').join('')+'</select>'+
      '<input type="date" class="bkD" min="'+today+'" value="'+tomorrow+'">'+
      '<div class="bkT">'+['10:00','12:30','15:00','17:30'].map((t,i)=>'<button class="csTm'+(i===1?' csOn':'')+'" type="button" data-tm="'+t+'">'+t+'</button>').join('')+'</div>'+
      '<button class="csBtn" type="button" data-book>Запросить запись →</button><div class="bkMsg"></div>';
  }
  if(id==='contacts'){
    const btn=c=>c?(c.href?'<a class="chBtn" href="'+esc(c.href)+'" target="_blank" rel="noopener"><i>'+c.ico+'</i>'+esc(c.label)+'</a>':'<button class="chBtn" type="button" data-chdemo><i>'+c.ico+'</i>'+esc(c.label)+'</button>'):'';
    const c1=parseCh(d.ch1),c2=parseCh(d.ch2);
    return '<div class="csT">Контакты</div>'+
      (btn(c1)||'<button class="chBtn" type="button" data-chdemo><i>💬</i>WhatsApp · ваш номер</button>')+
      (btn(c2)||(d.sampleReviews===false?'':'<button class="chBtn" type="button" data-chdemo><i>✈️</i>Telegram · @you</button>'))+
      '<button class="csBtn csGhost" type="button" data-vcard>⬇ Сохранить контакт</button>'+
      (safeHttp(d.link)?'<a class="chBtn" href="'+esc(safeHttp(d.link))+'" target="_blank" rel="noopener"><i>🔗</i>'+esc(String(d.link).replace(/^https?:\/\//,''))+'</a>':'')+
      '<p class="csSub">Свяжитесь с владельцем по указанным каналам.</p>';
  }
  if(id==='qr')return '<div class="csT">QR и ссылка</div><div class="qrWrap">'+qrSvg(d.url)+'</div><div class="qrUrl">'+esc(d.url||'modenna.cards/you')+'</div><p class="csSub" style="text-align:center">QR содержит указанный адрес. Онлайн-размещение визитки и доступность ссылки не проверены.</p><button class="csBtn csGhost" type="button" data-go="cover">↺ На обложку</button>';
  return '';
}
/* Board 019: Modenna Ecosystem. Hybrid is an additive card format, with existing release checks and tariff limits. */
function hybridNav074(mods){
  const priority=['contacts','book','services','about','why','reviews','promo','qr'];
  const keys=priority.filter(m=>mods.includes(m));
  return keys.length?'<nav class="mpHybridNav" aria-label="Разделы визитки">'+keys.map(m=>'<button type="button" data-go="'+m+'">'+esc(m==='book'?'Запись':MODS[m].t)+'</button>').join('')+'</nav>':'';
}
function renderCard(d){
  const t0=(window.performance&&performance.now)?performance.now():Date.now();
  const th=THEMES[d.theme]||THEMES.aurora;
  const acc=(d.accent&&d.accent!=='auto')?(ACCENTS[d.accent]||d.accent):th.a;
  const ctaInk=['noir','atelier','cedar'].includes(d.theme)&&(!d.accent||d.accent==='auto')?'#131619':'#fff';
  const vars='--ca:'+acc+';--cb:'+th.b+';--cbg:'+th.bg+';--cink:'+th.ink+';--cr:'+(d.radius||22)+'px;--cts:'+(d.ts||1)+';--cglow:'+(d.glow?1:0)+';--ccta:'+ctaInk;
  const themeKey=Object.prototype.hasOwnProperty.call(THEMES,d.theme)?d.theme:'aurora';
  const cls='cardScr cs mpTheme-'+themeKey+(d.grain?' csGrain':'')+(d.glow?' csGlow':'');
  let mods=(d.modules&&d.modules.length?d.modules:ALLMODS).filter(m=>MODS[m]);
  if(d.maxScreens)mods=mods.slice(0,d.maxScreens);
  if(!mods.length)mods=['cover'];
  let screens;
  if(d.fmt==='hybrid'){
    const nav=hybridNav074(mods);
    const body=mods.map((m,i)=>'<div class="csSec" data-sec="'+m+'">'+screenHtml(m,d)+((m==='cover'||(i===0&&!mods.includes('cover')))?nav:'')+'</div>').join('');
    screens=[{id:'single',t:'Hybrid',html:'<div class="'+cls+' single mpHybrid" style="'+vars+'" data-scr="single">'+body+'</div>'}];
  }else if(d.fmt==='single'){
    const body=mods.map(m=>'<div class="csSec" data-sec="'+m+'">'+screenHtml(m,d)+'</div>').join('');
    screens=[{id:'single',t:'Всё на одном',html:'<div class="'+cls+' single" style="'+vars+'" data-scr="single">'+body+'</div>'}];
  }else{
    screens=mods.map(m=>({id:m,t:MODS[m].t,html:'<div class="'+cls+'" style="'+vars+'" data-scr="'+m+'">'+screenHtml(m,d)+'</div>'}));
  }
  const html=screens.map(s=>s.html).join('');
  let weight=0;try{weight=new Blob([html+CARD_CSS]).size/1024}catch(e){weight=(html.length+CARD_CSS.length)/1024}
  const t1=(window.performance&&performance.now)?performance.now():Date.now();
  return{screens:screens,html:html,weight:weight,ms:Math.max(1,Math.round(t1-t0)),data:d};
}
const STAND_TRANS_CSS=[
'.vp.absF .tr{position:absolute;inset:0;display:block}',
'.vp.absF .tr .cardScr{position:absolute;inset:0;width:100%;height:100%}',
'.vp[data-trans=fade] .cardScr{opacity:0;transform:scale(.965);transition:opacity .5s cubic-bezier(.2,.8,.25,1),transform .5s cubic-bezier(.2,.8,.25,1);pointer-events:none}',
'.vp[data-trans=fade] .cardScr.scrOn{opacity:1;transform:none;pointer-events:auto}',
'.vp[data-trans=cube] .tr{perspective:1100px}',
'.vp[data-trans=cube] .cardScr{transition:transform .55s cubic-bezier(.2,.8,.25,1),opacity .55s cubic-bezier(.2,.8,.25,1);opacity:0;transform:rotateY(82deg);backface-visibility:hidden;pointer-events:none}',
'.vp[data-trans=cube] .cardScr.scrOn{opacity:1;transform:rotateY(0);pointer-events:auto}',
'.vp[data-trans=cube] .cardScr.scrL{transform:rotateY(-82deg)}',
'.vp[data-trans=stack] .cardScr{transition:transform .5s cubic-bezier(.2,.8,.25,1),opacity .5s cubic-bezier(.2,.8,.25,1);opacity:0;transform:translateY(46px) scale(.78);pointer-events:none}',
'.vp[data-trans=stack] .cardScr.stOn{opacity:1;transform:none;z-index:4;pointer-events:auto}',
'.vp[data-trans=stack] .cardScr.st1{opacity:1;transform:translateY(16px) scale(.94);z-index:3}',
'.vp[data-trans=stack] .cardScr.st2{opacity:.75;transform:translateY(30px) scale(.87);z-index:2}',
'.vp[data-trans=film] .tr{transition:transform .62s cubic-bezier(.3,.72,.22,1)}',
'.vp[data-trans=film] .cardScr{transition:transform .62s cubic-bezier(.3,.72,.22,1)}',
'.vp[data-trans=film].rolling .cardScr{transform:skewX(-3.5deg) translateX(-5px)}'
].join('\n');
function standaloneRuntime(){
  var vp=document.querySelector('.vp');
  if(!vp){return;}
  var tr=vp.querySelector('.tr');
  var screens=Array.prototype.slice.call(tr.children);
  var n=screens.length;
  var mode=vp.getAttribute('data-trans')||'swipe';
  var slides=(mode==='swipe'||mode==='film');
  var i=0,fr=null,dragEl=null;
  if(!slides){vp.classList.add('absF');}
  function lay(){
    for(var j=0;j<screens.length;j++){
      var d=j-i,el=screens[j];
      el.classList.toggle('scrOn',d===0);
      el.classList.toggle('scrL',d<0);
      el.classList.toggle('stOn',d===0);
      el.classList.toggle('st1',Math.abs(d)===1);
      el.classList.toggle('st2',Math.abs(d)===2);
      el.style.pointerEvents=(d===0)?'auto':'none';
    }
  }
  function dotsSync(){
    var bs=document.querySelectorAll('.dots button');
    for(var j=0;j<bs.length;j++){bs[j].className=(j===i)?'on':'';if(j===i)bs[j].setAttribute('aria-current','true');else bs[j].removeAttribute('aria-current');}
  }
  function apply(){
    if(slides){
      tr.style.transform='translateX('+(-i*100)+'%)';
      if(mode==='film'){vp.classList.add('rolling');clearTimeout(fr);fr=setTimeout(function(){vp.classList.remove('rolling');},640);}
    }else{tr.style.transform='';lay();}
    dotsSync();
  }
  function go(k){i=Math.max(0,Math.min(n-1,k));apply();}
  var db=document.querySelectorAll('.dots button');
  for(var q=0;q<db.length;q++){(function(b){b.addEventListener('click',function(){go(parseInt(b.getAttribute('data-i'),10)||0);});})(db[q]);}
  var sx=0,sy=0,dx=0,lock=null,drag=false;
  vp.addEventListener('pointerdown',function(e){
    if(n<2||!e.target||!e.target.closest)return;
    if(e.target.closest('button,select,input,a,textarea,label,[contenteditable]'))return;
    sx=e.clientX;sy=e.clientY;dx=0;lock=null;drag=true;
    if(slides)tr.style.transition='none';
  });
  window.addEventListener('pointermove',function(e){
    if(!drag)return;
    var mx=e.clientX-sx,my=e.clientY-sy;
    if(lock===null&&(Math.abs(mx)>8||Math.abs(my)>8)){lock=Math.abs(mx)>Math.abs(my)?'h':'v';}
    if(lock==='h'){
      dx=mx;
      if(slides){tr.style.transform='translateX(calc('+(-i*100)+'% + '+dx+'px))';}
      else{if(!dragEl)dragEl=tr.querySelector('.scrOn');if(dragEl){dragEl.style.transition='none';dragEl.style.transform='translateX('+(dx*.35)+'px) rotate('+(dx*.015)+'deg)';}}
      if(e.cancelable)e.preventDefault();
    }
  },{passive:false});
  function end(){
    if(!drag)return;drag=false;
    if(slides)tr.style.transition='';
    if(dragEl){dragEl.style.transition='';dragEl.style.transform='';dragEl=null;}
    if(lock==='h'){
      if(slides){tr.style.transition='';if(dx<-50)go(i+1);else if(dx>50)go(i-1);else go(i);}
      else{if(dx<-50)go(i+1);else if(dx>50)go(i-1);}
    }
    lock=null;
  }
  window.addEventListener('pointerup',end);
  window.addEventListener('pointercancel',end);
  document.addEventListener('click',function(e){
    if(!e.target||!e.target.closest)return;
    if(vp.getAttribute('data-draft')==='1'&&e.target.closest('[data-book],[data-vcard],a[href]')){e.preventDefault();alert('Черновик: внешние действия доступны после приёмки.');return;}
    var g=e.target.closest('[data-go]');
    if(g){var t=g.getAttribute('data-go');
      for(var j=0;j<screens.length;j++){if(screens[j].getAttribute('data-scr')===t){go(j);return;}}
      var sec=document.querySelector('[data-sec="'+t+'"]');
      if(sec)sec.scrollIntoView({behavior:'smooth',block:'start'});
      return;}
    var tm=e.target.closest('[data-tm]');
    if(tm){var bs=tm.parentNode.querySelectorAll('.csTm');for(var j2=0;j2<bs.length;j2++)bs[j2].classList.remove('csOn');tm.classList.add('csOn');return;}
    var bk=e.target.closest('[data-book]');
    if(bk){var s=bk.closest('.cardScr');var svc=s.querySelector('.bkS').value;var d=s.querySelector('.bkD').value;var tt=s.querySelector('.csTm.csOn');var m=s.querySelector('.bkMsg');
      var now=new Date(),today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
       if(!svc||!d||d<today||!s.querySelector('.bkD').checkValidity()||!tt){m.className='bkMsg csWarn';m.textContent='Выберите услугу, сегодняшнюю или будущую дату и время';return;}
      var recipient=vp.getAttribute('data-book-to')||'',kind=vp.getAttribute('data-book-kind')||'',text='Запрос записи: '+svc+' · '+d+' · '+tt.getAttribute('data-tm');
      if(!recipient){m.className='bkMsg csWarn';m.textContent='Канал записи не указан. Свяжитесь с владельцем через контакты.';return;}
      m.className='bkMsg csOk';m.textContent='Запрос подготовлен. Отправьте его владельцу; запись не подтверждена.';
      var dest=kind==='phone'?recipient+'?text='+encodeURIComponent(text):kind==='email'?recipient+'?subject='+encodeURIComponent('Запрос записи')+'&body='+encodeURIComponent(text):kind==='telegram'?recipient+'?text='+encodeURIComponent(text):recipient;
      window.open(dest,'_blank','noopener,noreferrer');return;}
    var vc=e.target.closest('[data-vcard]');
    if(vc){var a=document.querySelector('#vcardLink');if(a){a.click();}return;}
  });
  document.addEventListener('keydown',function(e){if(n<2||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target&&e.target.closest&&e.target.closest('input,select,textarea,[contenteditable]'))return;if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1);});
  apply();
}
function standalone(d){
  const card=renderCard(d);
  const tr=d.fmt==='hybrid'?'swipe':(d.trans&&TRANS[d.trans])?d.trans:'swipe';
  const dots=card.screens.length>1?'<div class="dots">'+card.screens.map((s,i)=>'<button type="button" data-i="'+i+'"'+(i===0?' class="on"':'')+' aria-label="'+esc(s.t)+'"></button>').join('')+'</div>':'';
  const vcHref='data:text/vcard;charset=utf-8,'+encodeURIComponent(vcardText(d));
  const bookTo=[parseCh(d.ch1),parseCh(d.ch2)].find(c=>c&&['phone','email','telegram'].includes(c.kind));
  return '<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8">'
   +'<meta name="viewport" content="width=device-width,initial-scale=1">'
   +'<title>'+esc(d.name||'Визитка')+' · Modenna</title>'
   +'<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@700;900&family=Manrope:wght@400;700;800&family=JetBrains+Mono:wght@600&display=swap" rel="stylesheet">'
   +'<style>'+CARD_CSS
   +'\nhtml,body{margin:0;height:100%;background:#0b0814;font-family:Manrope,system-ui}'
   +'.wrap{max-width:430px;margin:0 auto;height:100%;height:100dvh;display:flex;flex-direction:column}'
   +'.vp{flex:1;min-height:0;overflow:hidden;touch-action:pan-y;position:relative}'
   +'.tr{display:flex;height:100%;transition:transform .4s cubic-bezier(.2,.8,.25,1)}'
   +'.dots{display:flex;gap:2px;justify-content:center;padding:4px 8px max(4px,env(safe-area-inset-bottom))}'
   +'.dots button{display:grid;place-items:center;min-width:24px;width:24px;height:24px;border:0;background:transparent;cursor:pointer;padding:0}.dots button::before{content:"";width:8px;height:8px;border-radius:99px;background:#736888}.dots button:focus-visible{outline:2px solid #fff;outline-offset:1px;border-radius:8px}'
   +'.dots button.on::before{width:20px;background:linear-gradient(90deg,#7c5cff,#ff4d8d)}'
   +STAND_TRANS_CSS
   +'</style></head><body>'
   +(d.draft036?'<div role="status" style="position:fixed;z-index:9999;top:0;left:0;right:0;text-align:center;padding:5px;background:#a65c00;color:white;font:700 12px system-ui;pointer-events:none">ЧЕРНОВИК · НЕ ДЛЯ ВЫПУСКА</div>':'')
   +'<div class="wrap"><div class="vp" data-draft="'+(d.draft036?'1':'0')+'" data-trans="'+tr+'" data-book-to="'+esc(d.draft036?'':bookTo?.href||'')+'" data-book-kind="'+esc(d.draft036?'':bookTo?.kind||'')+'"><div class="tr">'+card.html+'</div></div>'+dots+'</div>'
   +(d.draft036?'':'<a id="vcardLink" download="contact.vcf" href="'+vcHref+'" hidden></a>')
   +'<script>('+standaloneRuntime.toString()+')();<\/script>'
   +'</body></html>';
}

function normalizeOrder(o){
  if(!o.modules||!o.modules.length)o.modules=ALLMODS.slice(0,TARIFFS[o.tariff||'pro'].max);
  o.modules=o.modules.filter(m=>MODS[m]);if(!o.modules.length)o.modules=['cover'];
  if(!o.trans||!TRANS[o.trans])o.trans='swipe';
  if(!o.cover||!COVERS[o.cover])o.cover='ava';
  if(typeof o.photo!=='string')o.photo='';
  if(!Array.isArray(o.reviews))o.reviews=[];
  while(o.reviews.length<2)o.reviews.push({n:'',t:''});
  if(o.promoBig===undefined||o.promoBig===null)o.promoBig='';
  if(o.promo===undefined||o.promo===null)o.promo='';
  return o;
}
/* проверка шлюза (жёсткий блок — 5/7 голосов) */
/* Precision 033 — deterministic card-quality checks; local validation only. */
function qualityChecks033(o){
  const items=[],add=(ok,t,hint)=>items.push({ok:!!ok,t,hint});
  const mods=o.modules||[],has=m=>mods.includes(m),txt=x=>String(x??'').trim();
  const known=(map,key)=>Object.prototype.hasOwnProperty.call(map,key);
  const c1=parseCh(o.ch1),c2=parseCh(o.ch2);
  add(txt(o.role).length>=2,'Обложка: профессия или род деятельности указан','Конвейер → Контент → Кто вы · город');
  add(!txt(o.ch2)||!!c2?.href,'Второй контакт: корректный формат или не указан','Исправьте канал 2 или оставьте поле пустым');
  add(!txt(o.link)||!!safeHttp(o.link),'Сайт: HTTP(S)-ссылка или не указан','Укажите полный адрес https://… либо очистите поле');
  add([o.p1,o.p2].every(p=>typeof p==='number'&&Number.isFinite(p)&&p>=0),'Цены: конечные неотрицательные суммы','Исправьте цены; 0 означает «по запросу»');
  add(!o.p2||!!txt(o.s2),'Вторая цена относится к указанной услуге','Заполните название услуги 2 или обнулите её цену');
  add(known(TARIFFS,o.tariff)&&mods.length<=TARIFFS[o.tariff].max&&new Set(mods).size===mods.length&&mods.every(m=>known(MODS,m)),'Модули: без повторов и в пределах тарифа','Проверьте список модулей в конвейере');
  add(mods[0]==='cover','Обложка открывается первой','Переместите обложку в начало списка модулей');
  add(has('contacts')||has('book'),'Есть раздел связи или запроса записи','Включите «Контакты» или «Запись», при необходимости заменив другой модуль');
  if(has('book'))add([c1,c2].some(c=>c&&['phone','email','telegram'].includes(c.kind)),'Запись: указан поддерживаемый канал доставки запроса','Укажите телефон, Telegram или email в контактах');
  if(has('reviews'))add((o.reviews||[]).every(r=>!r||(!txt(r.n)&&!txt(r.t))||(!!txt(r.n)&&!!txt(r.t))),'Отзывы: нет частично заполненных записей','Заполните имя и текст каждого отзыва либо очистите оба поля');
  if(has('qr'))add(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(txt(o.slug))&&!!safeHttp('https://modenna.cards/'+o.slug),'QR: корректная структура планируемого адреса (не проверка доступности)','Проверьте идентификатор визитки; при ошибке обратитесь к оператору');
  return items;
}
function slopCheck(o){
  normalizeOrder(o);
  const items=[];
  items.push({ok:(o.name||'').trim().length>=2,t:'Имя клиента заполнено',hint:'Конвейер → «Контент» → Имя'});
  const ch=parseCh(o.ch1);
  items.push({ok:!!(ch&&ch.href),t:'Формат канала связи корректен (доступность не проверена)',hint:'Конвейер → «Контент» → Канал 1'});
  items.push({ok:(o.about||'').trim().length>=40,t:'«Обо мне» — живой текст от 40 символов',hint:'Напишите историю клиента или нажмите «✨ Упаковать тексты»'});
  items.push({ok:!!(o.s1||'').trim(),t:'Первая услуга указана',hint:'Конвейер → «Контент» → Услуга 1'});
  if(o.modules.indexOf('reviews')>=0){
    const rv=(o.reviews||[]).filter(r=>r&&String(r.n||'').trim()&&String(r.t||'').trim());
    items.push({ok:rv.length>0,t:'Отзывы: минимум один заполненный, с именем (подлинность подтверждает оператор)',hint:'Добавьте реальный отзыв клиента — или отключите модуль «Отзывы»'});
  }
  if(o.modules.indexOf('promo')>=0){
    items.push({ok:(o.promo||'').trim().length>=10,t:'Акция: условия прописаны (от 10 символов)',hint:'Опишите условия — или отключите модуль «Акция»'});
  }
  const slop=findSlop([o.about,o.slogan,o.promo].join(' '));
  items.push({ok:slop.length===0,t:'Антислоп: без штампов'+(slop.length?' — найдено: «'+slop.slice(0,2).join('», «')+'»':''),hint:'«✨ Упаковать тексты» или перепишите вручную'});
  items.push(...qualityChecks033(o));
  return items;
}

function validDesign032(d,o){
  const own=(m,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(m,k);
  return !!d&&own(THEMES,d.theme)&&own(ACCENTS,d.accent)&&own(TRANS,d.trans)&&own(COVERS,d.cover)&&
    ['swipe','single','hybrid'].includes(d.fmt)&&Number.isFinite(d.ts)&&d.ts>=.85&&d.ts<=1.25&&Number.isInteger(d.radius)&&d.radius>=8&&d.radius<=32&&
    typeof d.grain==='boolean'&&typeof d.glow==='boolean'&&typeof d.photo==='string'&&
    (!d.photo||[0,1,2,3].some(i=>demoPhoto(i)===d.photo)||(/^data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(d.photo)))&&
    Array.isArray(d.modules)&&d.modules.includes('cover')&&d.modules.length<=TARIFFS[o.tariff].max&&new Set(d.modules).size===d.modules.length&&d.modules.every(m=>own(MODS,m))&&
    (o.tariff!=='start'||d.trans==='swipe');
}

return Object.freeze({THEMES,ACCENTS,TRANS,COVERS,MODS,TARIFFS,renderCard,standalone,slopCheck,validDesign032,parseCh,vcardText});})();
