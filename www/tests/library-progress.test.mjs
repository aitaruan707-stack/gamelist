import {test} from 'node:test';
import assert from 'node:assert/strict';
import {award,initial,readProgress} from '../core/store.mjs';

function storage(t,indexedDB,values={}){
  const writes=[];
  const localStorage={
    getItem:key=>values[key]??null,
    setItem:key=>writes.push(key),removeItem:key=>writes.push(key)
  };
  for(const [key,value] of Object.entries({indexedDB,localStorage})){
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>{
      if(descriptor)Object.defineProperty(globalThis,key,descriptor);
      else delete globalThis[key];
    });
  }
  t.after(()=>assert.deepEqual(writes,[]));
}
const config={initial:{coins:0,stock:[]},stages:50,firstWin:5,perStar:1,replay:2};
function won(id,count){
  const profile=initial(config,'en',id);
  for(let level=1;level<=count;level++)award(profile,config,{kind:'clear',id,level,stars:2,score:50});
  return profile;
}

test('Catalogue reads current and legacy saves in one read-only transaction and closes it',async t=>{
  const legacy=won('wild',3);
  Object.assign(legacy.games,won('ping',8).games,won('padel',4).games);
  const ping=won('ping',2);
  award(ping,config,{kind:'clear',id:'ping',level:1,stars:3,score:100});
  const records={player:legacy,'player:ping':ping,'player:padel':won('padel',0)};
  const before=structuredClone(records),calls=[];
  storage(t,{
    databases:async()=>[{name:'zupilo.arcade'}],
    open(name,version){
      calls.push([name,version]);
      const request={result:{
        transaction(store,mode){
          calls.push([store,mode]);
          const tx={objectStore:()=>({get:key=>({result:records[key]})})};
          queueMicrotask(()=>tx.oncomplete());
          return tx;
        },
        close(){calls.push('close');}
      }};
      queueMicrotask(()=>request.onsuccess());
      return request;
    }
  },{'zupilo.player.1.idol':JSON.stringify(won('idol',3))});
  assert.deepEqual(await readProgress(),{
    wild:{unlocked:4,cleared:3,stars:6},
    ping:{unlocked:3,cleared:2,stars:5}
  });
  assert.deepEqual(calls,[['zupilo.arcade',1],['profile','readonly'],'close']);
  assert.deepEqual(records,before);
});

test('Opening the catalogue on a fresh browser never creates a database',async t=>{
  let opened=false;
  storage(t,{databases:async()=>[],open(){opened=true;}});
  assert.deepEqual(await readProgress(),{});
  assert.equal(opened,false);
});

test('When enumeration is unavailable the first upgrade is aborted without creating a store',async t=>{
  let aborted=false;
  storage(t,{open(){
    const request={transaction:{abort(){aborted=true;queueMicrotask(()=>request.onerror());}}};
    queueMicrotask(()=>request.onupgradeneeded());
    return request;
  }});
  assert.deepEqual(await readProgress(),{});
  assert.ok(aborted);
});

test('Fallback counts wins rather than unlocks, including level 50, and ignores broken entries',async t=>{
  const values={
    'zupilo.player.1':JSON.stringify(won('jelly',49)),
    'zupilo.player.1.shuttle':JSON.stringify(won('shuttle',50)),
    'zupilo.player.1.moto':'{',
    'zupilo.player.1.ping':JSON.stringify({...won('ping',3),version:2}),
    'zupilo.player.1.wild':JSON.stringify(won('wild',0)),
    'zupilo.player.1.tide':JSON.stringify({version:1,games:{tide:{unlocked:8,
      stars:{0:3,1:1,2:3,3:'3',4:0,5:4,6:2.5,'01':2,8:3,55:2}}}})
  };
  storage(t,{open(){throw Error('Access denied');}},values);
  assert.deepEqual(await readProgress(),{
    jelly:{unlocked:50,cleared:49,stars:98},
    shuttle:{unlocked:50,cleared:50,stars:100},
    tide:{unlocked:8,cleared:2,stars:4}
  });
  assert.deepEqual(await readProgress(0),{});
});

test('Blocked storage still allows an anonymous catalogue',async t=>{
  storage(t,undefined);
  globalThis.localStorage.getItem=()=>{throw Error('Access denied');};
  assert.deepEqual(await readProgress(),{});
});
