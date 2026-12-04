// Native Intelligence: pure derived metrics, no invented financial data or server state.
export function summarize(orders,changed,formats){
 const edited=orders.filter(changed).length;
 return {total:orders.length,edited,untouched:orders.length-edited,
   distribution:formats.map(([key,label])=>({key,label,count:orders.filter(o=>o.format===key).length}))};
}
export function clientSnapshot(order,changed,formats){
 return {id:order.id,name:order.name||'Без имени',role:order.role||'Профессия',
  format:formats.find(([key])=>key===order.format)?.[1]||'Не выбран',
  draftChanged:changed(order),stage:'Примерка',next:'Проверьте имя, профессию и композицию'};
}
