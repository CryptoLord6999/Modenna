// Explicitly opt-in synthetic pilot; not an update to the current deployment.
import {pool,migrate} from '../../cloud-006/db.mjs';
import {migratePublication} from '../../cloud-007/publication.mjs';
import {migrateDirector} from '../../cloud-008/director.mjs';
import {migrateGuests} from '../../cloud-010/guest.mjs';
import {config,assertDedicated,provision} from '../../cloud-010/bootstrap.mjs';
import {migrateRecovery} from '../../signature/commercial/recovery.mjs';
import {shellApp} from '../shell/app.mjs';
import {renderClient} from '../client/render.mjs';
import {renderUnionAtelier} from '../atelier/render.mjs';
import {unionCommandAssets} from '../command/render.mjs';
import {unionExecutiveAssets} from '../executive/render.mjs';
import {unionLiveAssets} from './render.mjs';
if(process.env.MODENNA_UNION!=='1'||process.env.MODENNA_UNION_SHELL!=='1'||process.env.MODENNA_UNION_CLIENT!=='1'||process.env.MODENNA_UNION_ATELIER!=='1'||process.env.MODENNA_UNION_COMMAND!=='1'||process.env.MODENNA_UNION_EXECUTIVE!=='1'||process.env.MODENNA_UNION_LIVE!=='1')throw Error('Explicit Union opt-in required');
const opts=config(),db=pool();let server;
try{
 await assertDedicated(db);await migrate(db);await migratePublication(db);await migrateDirector(db);await migrateGuests(db);await migrateRecovery(db);await provision(db,opts.passwords,{rotate:opts.rotate});
 server=await shellApp(db,{...opts,unionEnabled:true,unionShellEnabled:true,unionClientDecorator:renderClient,unionAtelierDecorator:renderUnionAtelier,unionCommand:await unionCommandAssets(),unionExecutive:await unionExecutiveAssets(),unionLive:await unionLiveAssets()});server.requestTimeout=30000;server.headersTimeout=15000;
 server.listen(Number(process.env.PORT||3000),'0.0.0.0');console.log('Union 007 synthetic pilot started');
}catch(e){console.error('Union pilot startup rejected:',e.name);await db.end();process.exitCode=1}
if(server)for(const sig of ['SIGTERM','SIGINT'])process.on(sig,()=>server.close(async()=>{await db.end();process.exit(0)}));
