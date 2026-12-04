// Isolated synthetic commercial-readiness pilot. Never starts on a commercial database.
import {pool,migrate} from '../../cloud-006/db.mjs';
import {migratePublication} from '../../cloud-007/publication.mjs';
import {migrateDirector} from '../../cloud-008/director.mjs';
import {guestApp,migrateGuests} from '../../cloud-010/guest.mjs';
import {config,assertDedicated,provision} from '../../cloud-010/bootstrap.mjs';
import {migrateRecovery} from './recovery.mjs';
const opts=config(),db=pool();let server;
try{
 await assertDedicated(db);await migrate(db);await migratePublication(db);await migrateDirector(db);await migrateGuests(db);await migrateRecovery(db);await provision(db,opts.passwords,{rotate:opts.rotate});
 server=await guestApp(db,{...opts,signatureCommercial:true});server.requestTimeout=30000;server.headersTimeout=15000;
 server.listen(Number(process.env.PORT||3000),'0.0.0.0');console.log('Signature 009 synthetic pilot started');
}catch(e){console.error('Commercial-readiness pilot startup rejected:',e.name);await db.end();process.exitCode=1}
if(server)for(const sig of ['SIGTERM','SIGINT'])process.on(sig,()=>server.close(async()=>{await db.end();process.exit(0)}));
