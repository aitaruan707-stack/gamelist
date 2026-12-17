import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initial,award,refresh} from '../core/store.mjs';
import {runVideo} from '../core/rewards.mjs';
const c=JSON.parse(await readFile(new URL('../api/v1/config.json',import.meta.url),'utf8'));
const fresh=()=>refresh(initial(c,'zh'),100);

test('Daily streak, milestone, missed day and repeated claims',()=>{
  const p=fresh();
  for(let i=0;i<8;i++){
    refresh(p,100+i);
    assert.equal(award(p,c,{kind:'daily'}),c.dailyCoins[i%7]);
    assert.equal(award(p,c,{kind:'daily'}),0);
  }
  refresh(p,110);
  assert.equal(award(p,c,{kind:'daily'}),c.dailyCoins[0]);
  assert.equal(award(p,c,{kind:'goal'}),0);
  for(let i=0;i<c.dailyGoal;i++)award(p,c,{kind:'clear',id:'jelly',level:1,score:300,stars:3});
  assert.equal(award(p,c,{kind:'goal'}),c.dailyPrize);
  assert.equal(award(p,c,{kind:'goal'}),0);
  refresh(p,111);
  assert.equal(p.wins,0);
  assert.equal(p.bonus,false);
});
test('Unlocks, first clear, replay, scores and insufficient balance',()=>{
  const p=fresh();
  const run={kind:'clear',id:'mahjong',level:1,score:122,stars:2};
  assert.equal(award(p,c,{...run,level:2}),0);
  assert.equal(award(p,c,run),c.firstWin+c.perStar*2);
  assert.equal(award(p,c,{...run,score:90,stars:3}),c.replay);
  assert.equal(p.games.mahjong.stars[1],3);
  assert.equal(p.games.mahjong.scores[1],122);
  assert.equal(p.games.mahjong.unlocked,2);
  assert.equal(p.games.defense.unlocked,1);
  p.coins=c.prices[2];
  assert.equal(award(p,c,{kind:'buy',index:2}),true);
  assert.equal(award(p,c,{kind:'buy',index:2}),false);
  assert.equal(p.coins,0);
  assert.equal(p.stock[2],c.initial.stock[2]+1);
});
test('Video receipt is atomic, deduplicated, limited and resets on a new day',()=>{
  const p=fresh(), {limit,coins,stock}=c.video;
  for(let i=0;i<limit;i++){
    const action={kind:'video',receipt:'id'+i};
    assert.equal(award(p,c,action),coins);
    assert.equal(award(p,c,action),0);
  }
  assert.equal(award(p,c,{kind:'video',receipt:'overflow'}),0);
  assert.equal(p.coins,c.initial.coins+limit*coins);
  assert.deepEqual(p.stock,c.initial.stock.map((n,i)=>n+stock[i]*limit));
  refresh(p,101);assert.equal(p.receipts.length,0);
  assert.equal(award(p,c,{kind:'video',receipt:'new'}),coins);
});
test('Google event contract: no fill, unsupported, early close, foreign slot, partial callbacks and successful completion',async()=>{
  const listeners=new Map(),slot={addService(){}};
  const event=(key,params={})=>listeners.get(key)?.({slot,...params});
  let destroyed=0,unsupported=false;
  const mock={cmd:{push:fn=>fn()},apiReady:true,enums:{OutOfPageFormat:{REWARDED:1}},
    defineOutOfPageSlot:()=>unsupported?null:slot,
    pubads:()=>({addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k)}),
    display(){},enableServices(){},destroySlots(){destroyed++;}};
  globalThis.window={googletag:mock};
  const ask=()=>runVideo({},{provider:'gam',adUnit:'/test'},new AbortController().signal,en=>en);
  try{
    unsupported=true;assert.equal(await ask(),'error');unsupported=false;
    const empty=ask();event('slotRenderEnded',{isEmpty:true});assert.equal(await empty,'error');
    for(const flags of [0,1,2,3]){
      const result=ask();
      event('rewardedSlotReady',{makeRewardedVisible:()=>true});
      event('rewardedSlotGranted',{slot:{}});
      if(flags&1)event('rewardedSlotGranted');
      if(flags&2)event('rewardedSlotVideoCompleted');
      if(flags&1)event('rewardedSlotGranted');
      event('rewardedSlotClosed');event('rewardedSlotClosed');
      assert.equal(await result,flags===3?'complete':'cancel');assert.equal(listeners.size,0);
    }
    assert.equal(destroyed,5);
  }finally{delete globalThis.window;}
});
