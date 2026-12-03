import {normalizeBrief, newTestId, openTestOrder, saveTestOrder} from './handoff.mjs';
const suffix='modenna.night.operator.v1:';
export function readLabOrder(storage,id){
  const original=openTestOrder(storage,id);
  if(!original)return null;
  let editor=original;
  try{
    const value=JSON.parse(storage.getItem(suffix+id));
    if(value?.id===id&&value?.format===original.format)editor=normalizeBrief(value);
  }catch{}
  return {original,editor};
}
export function keepLabEdit(storage,id,fields){
  const order=openTestOrder(storage,id);
  if(!order)throw new Error('Missing test order');
  const draft=normalizeBrief({...fields,format:order.format});
  storage.setItem(suffix+id,JSON.stringify({id,...draft}));
}
export function resetLabEdit(storage,id){
  if(!openTestOrder(storage,id))throw new Error('Missing test order');
  storage.removeItem(suffix+id);
}
export function placeLabOrder(storage,prior,draft,random){
  const filtered=normalizeBrief(draft);
  // Reuse a still-identical order in this browser session; never overwrite it.
  if(prior){
    const same=openTestOrder(storage,prior);
    if(same&&Object.keys(filtered).every(k=>same[k]===filtered[k]))return prior;
  }
  const id=newTestId(random);
  return saveTestOrder(storage,id,filtered);
}
