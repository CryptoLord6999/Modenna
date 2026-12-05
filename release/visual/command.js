/* Restore existing filter visibility on authenticated session restoration. */
(()=>{
 const prior={queue,render,signedIn};
 function sync(){
  const operator=user?.role==='operator';
  for(const id of ['command-filter','command-summary','command-context'])document.getElementById(id).hidden=!operator;
  document.getElementById('command-history-label').hidden=!operator||!order?.history?.length;
  if(!operator)document.getElementById('command-empty').hidden=true;
 }
 queue=function(){prior.queue();sync()};
 render=function(){prior.render();sync()};
 signedIn=function(u){prior.signedIn(u);sync()};
 document.getElementById('search').oninput=queue;
 sync();
})();
