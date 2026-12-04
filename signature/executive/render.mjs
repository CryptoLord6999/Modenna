import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function once(s,a,b){if(s.indexOf(a)<0||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Executive anchor mismatch: '+a);return s.replace(a,()=>b)}
export function applyExecutive(html){
 if(html.includes('signature-executive.js'))throw Error('Executive already applied');
 html=once(html,'</head>','<link rel="stylesheet" href="/signature-executive.css"><script defer src="/signature-executive.js"></script></head>');
 html=once(html,'<body>','<body data-mdn-surface="executive">');
 html=once(html,'<span>Управление / 008</span>','<span>Executive · 008</span>');
 html=once(html,'<p id="status" role="status"></p>','<p class="executive-note">Тестовый контур · ручной учёт · без реальных платежей.</p><nav class="executive-nav" aria-label="Разделы управления"><a href="#executive-production">Производство</a><a href="#executive-money">Деньги</a><a href="#executive-subscriptions">Подписки</a></nav><p id="status" role="status"></p>');
 html=once(html,'<section><h2>Производство</h2>','<section id="executive-production"><h2>Производство</h2>');
 html=once(html,'<section><h2>Движение денег</h2>','<section id="executive-money"><h2>Движение денег</h2>');
 html=once(html,'<div id="flow"></div>','<div id="flow"></div><p id="executive-period" class="muted"></p><h3>По категориям</h3><div class="scroll"><table><thead><tr><th>Тип</th><th>Категория</th><th>Сумма</th><th>Операции</th></tr></thead><tbody id="executive-categories"></tbody></table></div><details><summary>Движение по дням</summary><div class="scroll"><table><thead><tr><th>Дата</th><th>Поступления</th><th>Выплаты</th><th>Разница</th></tr></thead><tbody id="executive-daily"></tbody></table></div></details>');
 return once(html,'<section><h2>Подписки</h2>','<section id="executive-subscriptions"><h2>Подписки</h2>');
}
export function applyClient(html){
 if(html.includes('signature-client.js'))throw Error('Client already applied');
 html=once(html,'</head>','<link rel="stylesheet" href="/signature-client.css"><script defer src="/signature-client.js"></script></head>');
 html=once(html,'<div id="queue"></div>','<p id="client-overview" hidden></p><div id="queue"></div>');
 return once(html,'<div id="qc"></div>','<div id="qc"></div><section id="client-service" hidden><h3>Моя визитка и обслуживание</h3><p id="client-next"></p><p id="client-plan" role="status"></p><p>Обновления выполняются оператором. Публикация изменяется только после вашего согласия.</p></section>');
}
export async function executiveAssets(){const [tokens,css,js,clientCss,clientJs]=await Promise.all([read('../design/tokens.css'),read('./executive.css'),read('./executive.js'),read('./client.css'),read('./client.js')]);return {css:tokens+'\n'+css,js,clientCss,clientJs}}
