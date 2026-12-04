// Optional engine. Navigation commits synchronously; visual effects never gate actions.
export function createMotion(button,indicator){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let enabled=true,engine=null,playing=null;
 function stop(){try{playing?.stop?.();playing?.cancel?.()}catch{}playing=null;}
 function sync(){const effective=enabled&&!reduced.matches;button.setAttribute('aria-pressed',String(enabled));button.textContent=enabled?'Движение: вкл.':'Движение: выкл.';indicator.textContent=!effective?'Без анимации':engine?'Motion / mini':'Нативный режим';}
 button.onclick=()=>{enabled=!enabled;stop();sync();};
 reduced.addEventListener('change',()=>{stop();sync();});
 import('./motion-runtime.js').then(m=>{engine=m.animate;sync();}).catch(()=>sync());sync();
 return {enter(element){
  stop();if(!enabled||reduced.matches)return;
  try{
   if(engine)playing=engine(element,{opacity:[0.86,1],transform:['translateY(5px)','translateY(0px)']},{duration:0.18,ease:[0.2,0.7,0.2,1]});
   else if(element.animate)playing=element.animate([{opacity:.86,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0px)'}],{duration:180,easing:'cubic-bezier(.2,.7,.2,1)'});
  }catch{stop();}
 }};
}
