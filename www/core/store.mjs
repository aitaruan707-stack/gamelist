// A single read/write transaction covers inventory, progress and the daily receipt.
export const ids = ['jelly','mahjong','defense','prism','velvet','puffin','glowcap','sunbay','wild','hoard','ping','padel','slice','stunt','tide','stamp','fishing','shuttle','idol','moto'];
let offset=0;
export const day = () => Math.floor((Date.now()+offset) / 86400000);
function validConfig(c) {
  const count=v=>Number.isSafeInteger(v)&&v>=0;
  const list=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(count);
  return c?.version===1 && c.stages===50 && list(c.prices,3) && list(c.dailyCoins,7)
    && list(c.initial?.stock,3) && list(c.video?.stock,3)
    && [c.initial.coins,c.firstWin,c.perStar,c.replay,c.dailyGoal,c.dailyPrize,c.video.coins,c.video.limit].every(count)
    && ['demo','gam'].includes(c.video.provider);
}
export async function config() {
  const uri = './api/v1/config.json';
  const control=new AbortController();
  const timeout=setTimeout(()=>control.abort(),5000);
  let data;
  try {
    const response=await fetch(uri,{cache:'no-cache',signal:control.signal});
    if(!response.ok) throw Error('Configuration unavailable');
    data=await response.json();
    if(!validConfig(data)) throw Error('Invalid configuration');
    const serverTime=Date.parse(response.headers.get('Date')) + Number(response.headers.get('Age')||0)*1000;
    if(Number.isFinite(serverTime))offset=serverTime-Date.now();
  } catch(error) {
    data=null;
    try { data=JSON.parse(localStorage.getItem('zupilo.config.50')); } catch {}
    if(!validConfig(data)) throw error;
    return data;
  } finally {clearTimeout(timeout);}
  try { localStorage.setItem('zupilo.config.50', JSON.stringify(data)); } catch {}
  return data;
}
export function initial(c,lang,id) {
  return {version:1,lang,sound:true,music:false,coins:c.initial.coins,stock:[...c.initial.stock],
    games:Object.fromEntries((id?[id]:ids).map(k=>[k,{unlocked:1,scores:{},stars:{}}])),
    claimed:-1,streak:0,day:-1,wins:0,bonus:false,receipts:[]};
}
export function refresh(p,t=day()) {
  if(p.day<t) Object.assign(p,{day:t,wins:0,bonus:false,receipts:[]});
  return p;
}
export function award(p,c,action) {
  switch (action.kind) {
    case 'video': {
      if(!action.receipt || p.receipts.includes(action.receipt)||p.receipts.length>=c.video.limit) return 0;
      p.receipts.push(action.receipt);
      p.coins+=c.video.coins;
      p.stock=p.stock.map((n,i)=>n+c.video.stock[i]);
      return c.video.coins;
    }
    case 'clear': {
      const {id,level,score,stars}=action,g=p.games[id];
      if(!g || level<1 || level>g.unlocked || !Number.isInteger(level) || ![1,2,3].includes(stars)) return 0;
      const amount=g.stars[level]?c.replay:c.firstWin+stars*c.perStar;
      g.unlocked=Math.max(g.unlocked,Math.min(c.stages,level+1));
      g.stars[level]=Math.max(g.stars[level]||0,stars);
      g.scores[level]=Math.max(g.scores[level]||0,Math.floor(score));
      p.wins++;p.coins+=amount;return amount;
    }
    case 'daily':
      if(p.claimed>=p.day) return 0;
      p.streak=nextDayIndex(p)+1;
      p.claimed=p.day;
      p.coins+=c.dailyCoins[p.streak-1];
      return c.dailyCoins[p.streak-1];
    case 'goal':
      if(p.bonus||p.wins<c.dailyGoal) return 0;
      p.bonus=true;p.coins+=c.dailyPrize;return c.dailyPrize;
    case 'buy': {
      const price=c.prices[action.index];
      if(!Number.isInteger(price)||p.coins<price) return false;
      p.stock[action.index]++;p.coins-=price;return true;
    }
  }
}
export const nextDayIndex=p=>p.claimed===p.day-1?p.streak%7:0;
export async function openStore(c,lang,id) {
  if(!ids.includes(id))throw Error('Unknown game');
  const key='player:'+id, fallback='zupilo.player.1.'+id;
  let db, memory, mode='IndexedDB';
  try {
    db=await new Promise((resolve,reject)=>{
      const r=indexedDB.open('zupilo.arcade',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('profile');
      r.onblocked=()=>reject(Error('Profile blocked'));
      r.onerror=()=>reject(r.error);
      r.onsuccess=()=>resolve(r.result);
    });
  } catch {
    try { localStorage.setItem('zupilo.test','1');localStorage.removeItem('zupilo.test');mode='localStorage'; }
    catch {mode='memory';}
  }
  // Read the previous shared wallet once on first use. Future writes are per title.
  const prepare=(saved,legacy)=>{
    const profile=saved?.version===1?saved:legacy?.version===1&&legacy.games?.[id]
      ? {...legacy,games:{[id]:legacy.games[id]}}:initial(c,lang,id);
    profile.lang=lang;
    return refresh(profile);
  };
  function commit(fn=()=>{}) {
    return new Promise((resolve,reject)=>{
      if(!db) {
        let saved,legacy;
        if(mode==='localStorage')try {
          saved=JSON.parse(localStorage.getItem(fallback));
          if(!saved)legacy=JSON.parse(localStorage.getItem('zupilo.player.1'));
        } catch {}
        const p=prepare(saved||memory,legacy);
        const result=fn(p);
        if(mode==='localStorage') localStorage.setItem(fallback,JSON.stringify(p));
        memory=p;resolve({p,result});return;
      }
      const tx=db.transaction('profile','readwrite'), store=tx.objectStore('profile');
      const req=store.get(key);
      let p,result;
      const write=legacy=>{
        try {p=prepare(req.result,legacy);result=fn(p);store.put(p,key);}
        catch(error) {tx.abort();reject(error);}
      };
      req.onsuccess=()=>{
        if(req.result)return write();
        const old=store.get('player');
        old.onsuccess=()=>write(old.result);
      };
      tx.oncomplete=()=>resolve({p,result});
      tx.onabort=()=>reject(tx.error||Error('Save failed'));
    });
  }
  return {commit,mode};
}

// Catalogue visits must not initialise a wallet, roll the day forward or
// migrate the old shared save. Read every title in one consistent snapshot.
async function indexedProfiles(){
  const name='zupilo.arcade';
  if(indexedDB.databases && !(await indexedDB.databases()).some(db=>db.name===name))return null;
  const db=await new Promise((resolve,reject)=>{
    const request=indexedDB.open(name,1);
    // Older browsers cannot enumerate databases. Also covers deletion
    // between enumeration and open. Aborting leaves no empty database.
    request.onupgradeneeded=()=>request.transaction.abort();
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>{
      request.onsuccess=()=>request.result.close();
      resolve(null);
    };
    request.onsuccess=()=>resolve(request.result);
  });
  if(!db)return null;
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('profile','readonly'),store=tx.objectStore('profile');
      const legacy=store.get('player'),titles=ids.map(id=>store.get('player:'+id));
      tx.oncomplete=()=>resolve(titles.map(req=>req.result??legacy.result));
      tx.onabort=()=>reject(tx.error);
    });
  }finally{db.close();}
}

export async function readProgress(totalLevels=50){
  if(!Number.isSafeInteger(totalLevels)||totalLevels<1)return {};
  let profiles;
  try{profiles=await indexedProfiles();}catch{}
  if(!profiles){
    let legacy;
    try{legacy=JSON.parse(localStorage.getItem('zupilo.player.1'));}catch{}
    profiles=ids.map(id=>{
      try{return JSON.parse(localStorage.getItem('zupilo.player.1.'+id))??legacy;}
      catch{return null;}
    });
  }
  const summary={};
  for(const [i,id] of ids.entries()){
    const profile=profiles[i],g=profile?.games?.[id];
    if(profile?.version!==1||!Number.isSafeInteger(g?.unlocked)||
       g.unlocked<1||g.unlocked>totalLevels||!g.stars||
       typeof g.stars!=='object'||Array.isArray(g.stars))continue;
    // The final level stays unlocked both before and after its first win.
    const last=g.unlocked===totalLevels?totalLevels:g.unlocked-1;
    let cleared=0,stars=0;
    for(const [key,value] of Object.entries(g.stars)){
      const level=Number(key);
      if(!Number.isSafeInteger(level)||String(level)!==key||level<1||level>last||![1,2,3].includes(value))continue;
      cleared++;stars+=value;
    }
    if(cleared)summary[id]={unlocked:g.unlocked,cleared,stars};
  }
  return summary;
}
