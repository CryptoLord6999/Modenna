import {keepLabEdit,placeLabOrder,readLabOrder,resetLabEdit} from './operator.mjs';
const params=new URLSearchParams(location.search);
const operator=params.has('order');
const id=params.get('order');
let previous=null;
const info=document.getElementById('lab-info');
const go=document.getElementById('lab-open');
const form=document.getElementById('details');
const button=form.querySelector('button[type=submit]');
const reset=document.getElementById('reset');
const note=(t)=>{info.textContent=t;};
const opsLink=id=>'./?order='+encodeURIComponent(id);
const api=globalThis.nightFit;

if(operator){
  let order=null;
  try {order=readLabOrder(sessionStorage,id);}catch{}
  if(!order){
    const layout=document.querySelector('.layout');
    layout.hidden=true;
    document.querySelector('h1').textContent='Тестовый заказ не найден';
    note('Открой заказ из примерочной в этой же вкладке. Здесь нет общей базы заказов.');
  }else{
    document.querySelector('.intro .eyebrow').textContent='STUDIO / ЛОКАЛЬНЫЙ ЗАКАЗ';
    document.querySelector('h1').textContent='Рабочий макет';
    document.querySelector('.intro p:last-child').textContent='Формат выбрал клиент. Можно править содержание, не меняя исходную заявку.';
    note(id+' · Черновик виден только в этой вкладке.');
    api.open(order.editor);
    for(const b of document.querySelectorAll('[data-format]')){
      if(b.dataset.format!==order.original.format)b.hidden=true;
      else b.disabled=true;
    }
    button.textContent='Сохранить правки оператора';
    reset.textContent='Вернуть данные из заявки';
    form.onsubmit=e=>{
      e.preventDefault();
      try{
        keepLabEdit(sessionStorage,id,api.read());
        note(id+' · Правки сохранены. Заявка клиента не изменилась.');
      }catch{note('Черновик не сохранился. Исходная заявка не изменена.');}
    };
    reset.onclick=()=>{
      try{
        resetLabEdit(sessionStorage,id);
        api.open(order.original);
        note(id+' · Восстановлены данные из исходной заявки.');
      }catch{note('Не удалось восстановить исходную заявку.');}
    };
  }
}else{
  button.textContent='Создать тестовый заказ';
  form.onsubmit=e=>{
    e.preventDefault();
    try{
      previous=placeLabOrder(sessionStorage,previous,api.read());
      go.href=opsLink(previous);go.hidden=false;
      note(previous+' · Тестовый заказ создан. Реальная заявка не отправлена.');
    }catch{note('Заказ не создан. Проверь имя и подпись или загрузи фото меньшего размера.');}
  };
}
