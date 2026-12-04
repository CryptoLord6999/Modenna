import {HttpError} from '../../cloud-006/service.mjs';
export async function clientService(db,u,id){
 if(!u)throw new HttpError(401,'Войдите в аккаунт');
 if(u.role!=='client')throw new HttpError(403,'Только клиент');
 if(!/^MDN-[0-9A-F]{24}$/.test(id))throw new HttpError(404,'Заказ не найден');
 const {rows:[r]}=await db.query("SELECT o.id,s.status,s.monthly_kopecks::text AS amount FROM cloud_orders o LEFT JOIN LATERAL (SELECT status,monthly_kopecks FROM director_subscription_events WHERE order_id=o.id ORDER BY created_at DESC,id DESC LIMIT 1) s ON true WHERE o.id=$1 AND o.client_id=$2",[id,u.id]);
 if(!r)throw new HttpError(404,'Заказ не найден');
 return {subscription:r.status?{status:r.status,amount:r.amount}:null};
}
