// Union 001: navigation contract only. Authorization remains in Perfection.
export const CONTRACT_VERSION='union-001';
export const formats=Object.freeze(['contact','original','poster','winter','light','one']);
const destinations=Object.freeze({
 fitting:Object.freeze({key:'fitting',label:'Примерка',href:'/client'}),
 orders:Object.freeze({key:'orders',label:'Мои заказы',href:'/desk'}),
 recovery:Object.freeze({key:'recovery',label:'Восстановление доступа',href:'/access'}),
 command:Object.freeze({key:'command',label:'Производство и студия',href:'/desk'}),
 executive:Object.freeze({key:'executive',label:'Управление',href:'/director'})
});
const roles=Object.freeze({client:['fitting','orders','recovery'],operator:['command'],owner:['executive','command']});
export function navigation(role){
 if(!Object.hasOwn(roles,role))throw new Error('Unsupported role');
 return roles[role].map(key=>({...destinations[key]}));
}
export function context(role,visibleCount){
 if(!Number.isInteger(visibleCount)||visibleCount<0||visibleCount>200)throw new Error('Invalid list count');
 return {contract:CONTRACT_VERSION,role,navigation:navigation(role),formats:[...formats],
   queue:{visibleCount,limit:200,mayBeTruncated:visibleCount===200}};
}
