import {keepLabEdit,readLabOrder,resetLabEdit} from './operator.mjs';
const themes={night:'midnight',forest:'cedar',glass:'atelier'};

export function swipeContext(storage,id,specimen){
  const pair=readLabOrder(storage,id);
  if(!pair||pair.original.format!=='swipe') return null;
  const {original,editor}=pair;
  const make=(request)=>({
    ...specimen,
    name:request.name, role:request.role, about:request.about,
    photo:request.photo||specimen.photo, theme:themes[request.tone],
    // A real-looking sample can lead to external actions; don't reuse its link,
    // handles, or reviews on this personal-data-shaped local candidate.
    url:'',ch1:'',ch2:'',reviews:[],sampleReviews:false,
    modules:specimen.modules.filter(key=>!['reviews','qr','book'].includes(key))
  });
  return Object.freeze({
    originalCard:make(original), workingCard:make(editor),
    keep:(text)=>keepLabEdit(storage,id,{...editor,...text}),
    reset:()=>resetLabEdit(storage,id)
  });
}
