import {swipeContext} from '../../fitting/swipe-context.mjs';
const params=new URLSearchParams(location.search);
if(!params.has('order')){
  await import('./mobile.js');
}else{
  const id=params.get('order');
  let context=null;
  try {context=swipeContext(sessionStorage,id,specimen);}catch{}
  if(!context){
    document.querySelector('.desk').hidden=true;
    document.querySelector('footer').hidden=true;
    document.querySelector('.modes').hidden=true;
    document.querySelector('h1').textContent='Свайп-заказ не найден';
    document.querySelector('.meta').textContent='Открой свайп-заказ из примерочной в этой же вкладке.';
  }else{
    globalThis.modennaOrderContext=context;
    document.querySelector('.meta').textContent=id+' · Тестовый свайп-заказ';
    document.querySelector('h1').textContent=context.originalCard.name;
    document.querySelector('#reset').textContent='Вернуть данные из заявки';
    document.querySelector('#reference small').textContent='Данные из заявки';
    const back=document.querySelector('a.back');
    back.href='../../fitting/?order='+encodeURIComponent(id);
    back.textContent='← К заказу';
    await import('./mobile.js');
  }
}
