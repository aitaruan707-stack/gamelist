/**
 * From the site root, serve the games on port 8125, then run
 * node scripts/capture-first.mjs [game-id ...].
 * The public input surface and game clock drive a regular first level.
 */
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {catalogue} from './pages.mjs';
import {solve} from '../games/prism.mjs';

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8125/';
const output=new URL('../assets/plays/',import.meta.url);
const shots={
  jelly:async({drag,step})=>{
    await drag([48,335],[429,184]);
    const s=await step(125);
    assert.equal(s.cuts,1);
  },
  mahjong:async({drag,step})=>{
    await drag([169,225],[317,225],true);
    const match=await step(175);assert.ok(match.dragTarget>=0);
  },
  defense:async({s,tap,step,key})=>{
    await tap([112,195]);await tap([368,195]);await tap(s.startWave);await key('q');
    await tap([247,158]);
    await step(1530);await key('q');
    const state=await step(183);
    assert.equal(state.stance,'star');assert.ok(state.enemies.length>=2);
  },
  prism:async({s,tap,step})=>{
    const moves=solve(s);
    await tap(s.targets[moves[0]]);
    const state=await step(257);assert.ok(state.runners.length);
  },
  velvet:async({s,tap,step})=>{
    await tap(s.shoot);
    const state=await step(291);assert.ok(state.targets[0][1]>s.targets[0][1]);
  },
  puffin:async({s,tap,step})=>{
    const points=l=>l.value==='×2'?100:l.value;
    const choose=g=>g.lanes.reduce((a,b)=>points(a)>points(b)?a:b).ring;
    await tap(choose(s.upcoming[0]));
    for(let i=0;i<3;i++){
      const state=await step(i?2219:1500);
      await tap(choose(state.upcoming[1]));
    }
    const near=await step(2050);assert.equal(near.index,3);assert.ok(near.flock>5);
  },
  glowcap:async({tap,step,use})=>{
    await tap([315,260]);
    let state=await step(4500);
    for(let i=0;i<40;i++){
      const near=state.enemies.some(a=>Math.hypot(a.x-state.player.x,a.y-state.player.y)<160);
      if(near)break;
      state=await step(100);
    }
    await use(2);state=await step(137);assert.ok(state.pulse?.count);
  },
  sunbay:async({s,tap,step})=>{
    let state=s;
    for(let i=0;i<15&&state.cash<48;i++){
      await tap(state.lanes[0].target);
      state=await step(1300);
    }
    await tap(s.buttons[2]);state=await step(5200);
    assert.equal(state.lanes.length,2);
    await tap(state.lanes[0].target);await step(380);
  },
  wild:async({s,tap,step})=>{
    await tap(s.cards[1]);await step(450);await tap(s.start);
    const state=await step(1590);assert.equal(state.phase,'battle');
  },
  hoard:async({s,tap,step})=>{
    await tap(s.gems[0].slice(1));
    const state=await step(774);assert.ok(state.inFlight>0);
  },
};
// [left, top, width] in CSS pixels. The matching game's camera determines the crop.
const framing={
  jelly:[85,0,790],
  mahjong:[155,92,644],
  defense:[24,31,644],
  prism:[0,0,960],
  velvet:[501,184,251],
  puffin:[232,245,517],
  glowcap:[265,115,455],
  sunbay:[199,60,579],
  wild:[156,54,397],
  hoard:[122,55,284],
};
async function record(browser,id){
  const p=await browser.newPage({viewport:{width:960,height:714},deviceScaleFactor:2});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  try{
    await p.addInitScript(()=>{
      const next=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>cb.name==='tick'?0:next(cb);
    });
    const {slug}=catalogue.find(g=>g.id===id);
    await p.goto(new URL(slug+'.html',base).href);
    await p.waitForSelector('#board');
    for(let i=0;i<3;i++){
      const {height}=await p.locator('#board').boundingBox();
      const goal=id==='prism'?873:540;
      if(Math.round(height)===goal)break;
      await p.setViewportSize({width:960,height:p.viewportSize().height+goal-Math.round(height)});
      await p.waitForTimeout(120);
    }
    await p.waitForLoadState('networkidle');
    await p.evaluate(()=>document.fonts.ready);
    const step=ms=>p.evaluate(ms=>{advanceTime(ms);return JSON.parse(render_game_to_text()).game;},ms);
    const pos=pt=>p.evaluate(([x,y])=>{
      const b=document.querySelector('#board').getBoundingClientRect(),[u,v]=gameScreenPoint(x,y);
      return [b.x+u,b.y+v];
    },Array.isArray(pt)?pt:[pt.x,pt.y]);
    const tap=async pt=>p.mouse.click(...await pos(pt));
    const drag=async(a,b,hold=false)=>{
      await p.mouse.move(...await pos(a));await p.mouse.down();
      await p.mouse.move(...await pos(b),{steps:12});if(!hold)await p.mouse.up();
    };
    const key=k=>p.keyboard.press(k);
    const use=async i=>{
      const n=await p.evaluate(i=>JSON.parse(render_game_to_text()).inventory[i],i);
      await p.locator('[data-act="use-'+i+'"]:visible').last().click();
      await p.waitForFunction(([n,i])=>JSON.parse(render_game_to_text()).inventory[i]===n-1,[n,i],{timeout:2500});
    };
    const s=await step(350);
    await shots[id]({s,tap,step,key,drag,use});
    // Frame each shot in board pixels, leaving the surrounding app out.
    const data=await p.evaluate(([x,y,w])=>{
      const board=document.querySelector('#board'),k=board.width/960;
      if(x+w>960||k*(y+w*9/16)>board.height+.1)throw Error('Capture exceeds the board');
      const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
      const c=canvas.getContext('2d');
      c.imageSmoothingQuality='high';
      c.drawImage(board,x*k,y*k,w*k,w*9/16*k,0,0,960,540);
      return canvas.toDataURL('image/webp',.91).split(',')[1];
    },framing[id]);
    assert.deepEqual(errors,[]);
    const bytes=Buffer.from(data,'base64');
    await writeFile(new URL(id+'.webp',output),bytes);
    console.log(id,bytes.length);
  }finally{await p.close()}
}
const ids=process.argv.slice(2);
await mkdir(output,{recursive:true});
const browser=await chromium.launch();
try{
  for(const id of ids.length?ids:Object.keys(shots)){
    try{await record(browser,id)}catch(error){console.error(id,error);process.exitCode=1}
  }
}finally{await browser.close()}
