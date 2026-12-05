// Current snapshot only: never interpret current stage counts as historical conversion.
const stages=['received','in_work','review','awaiting','approved'];
const count=v=>{if(!Number.isSafeInteger(v)||v<0)throw Error('Invalid count');return v};
export function summarize(d){
 const total=count(d.totals.orders),counts=Object.fromEntries(stages.map(k=>[k,0])),seen=new Set();
 for(const x of d.stages){if(!Object.hasOwn(counts,x.status)||seen.has(x.status))throw Error('Invalid stage');seen.add(x.status);counts[x.status]=count(x.count)}
 if(Object.values(counts).reduce((a,b)=>a+b,0)!==total)throw Error('Inconsistent snapshot');
 const production=counts.received+counts.in_work+counts.review;
 const approvals=counts.awaiting,approved=counts.approved;
 const subscriptions={active:0,paused:0,cancelled:0};
 for(const x of d.subscriptions){if(!Object.hasOwn(subscriptions,x.status))throw Error('Invalid subscription');subscriptions[x.status]++}
 return {total,production,approvals,approved,approvedShare:total?Math.round(approved/total*100):null,subscriptions};
}
