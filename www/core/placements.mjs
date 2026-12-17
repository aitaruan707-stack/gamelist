// Per-browser aggregate counters, split by ad provider. No identifiers or network requests.
export function measure(game,level,provider,placement,event){
  const key='zupilo.reward.v1.'+game+'.'+provider;
  try{
    const counts=JSON.parse(localStorage.getItem(key)||'{}');
    const row=counts[placement]??={};
    row[event]=(row[event]||0)+1;
    localStorage.setItem(key,JSON.stringify(counts));
  }catch{/* Storage restrictions must never affect delivery. */}
  window.dispatchEvent(new CustomEvent('zupilo:reward',{detail:{game,level,provider,placement,event}}));
}
