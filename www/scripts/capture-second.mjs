// Capture real board frames at a reproducible simulation time in a fresh browser profile.
// Run with the local preview up. Optional arguments restrict the capture to selected IDs.
import assert from 'node:assert/strict';
import {writeFile,mkdir} from 'node:fs/promises';
import {tourGames} from './tour.mjs';
import {solve,stages} from '../games/stamp.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8125/';
const args=process.argv.slice(2);
const browser=await chromium.launch();
const out=new URL('../assets/plays/',import.meta.url);
const cards=['ping','padel','slice','stunt','tide','stamp','fishing','shuttle','idol','moto'];

async function capture(id){
  const {slug}=tourGames.find(g=>g.id===id);
  const p=await browser.newPage({viewport:{width:1420,height:1010},deviceScaleFactor:2});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(7400);
  await p.addInitScript(()=>{
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>fn.name==='tick'?0:raf(fn);
  });
  await p.goto(new URL(slug+'.html',base).href);
  await p.waitForFunction(()=>!!window.render_game_to_text&&JSON.parse(render_game_to_text()).game);
  await p.evaluate(()=>document.fonts.ready);
  // Freeze the playfield aspect ratio regardless of local font measurements.
  for(let i=0;i<4;i++){
    const {height}=await p.locator('#board').boundingBox();
    if(Math.abs(height-780)<=1)break;
    await p.setViewportSize({width:1420,height:p.viewportSize().height+Math.round(780-height)});
    await p.waitForTimeout(105);
  }
  const step=ms=>p.evaluate(ms=>{
    advanceTime(ms);
    return JSON.parse(render_game_to_text()).game;
  },ms);
  const location=pos=>p.evaluate(([x,y])=>{
    const [u,v]=gameScreenPoint(x,y),board=document.querySelector('#board').getBoundingClientRect();
    return [board.x+u,board.y+v];
  },Array.isArray(pos)?pos:[pos.x,pos.y]);
  const tap=async pos=>p.mouse.click(...await location(pos));
  const move=async pos=>p.mouse.move(...await location(pos));
  const use=async i=>p.locator('[data-act="use-'+i+'"]:visible').last().click();
  const until=async condition=>{
    for(let i=0;i<240;i++){const g=await step(1000/30);if(condition(g))return g}
    throw Error('Timed out in '+id);
  };
  await p.waitForLoadState('networkidle');
  const first=await step(360);
  // Fraction of the board to frame horizontally, and the centre of the frame.
  let frame;
  if(id==='ping'){
    await p.keyboard.press('Space');
    const shot=await step(383);assert.equal(shot.rally,1);
    frame=[.78,.50,.432];
  }
  if(id==='padel'){
    assert.equal(first.court,'tennis');
    await p.keyboard.press('Space');
    const shot=await step(933);assert.equal(shot.rally,1);
    frame=[.463,.545,.541];
  }
  if(id==='slice'){
    const [x,y]=first.center;
    await move([x,y+50]);await p.mouse.down();await step(1320);
    await move([x+150,y+16]);await p.mouse.up();
    const shards=await step(78);assert.equal(shards.broken,1);
    frame=[.59,.35,.46];
  }
  if(id==='stunt'){
    await tap(first.lanes[1]);await step(180);await use(0);
    const approach=await until(g=>g.gems>0);
    await tap(approach.lanes[1+approach.upcoming[0].preferred]);
    const air=await until(g=>g.airborne);
    await tap(air.lanes[1+air.upcoming[0].preferred]);
    const roll=await step(227);assert.ok(roll.rolling);
    frame=[.569,.451,.557];
  }
  if(id==='tide'){
    await p.keyboard.down('w');await step(590);await p.keyboard.down('d');
    await step(172);await p.keyboard.up('d');await step(343);
    await p.keyboard.press('Space');const sail=await step(160);
    assert.ok(sail.balls.length);
    frame=[.542,.485,.398];
  }
  if(id==='stamp'){
    // Complete the first print to reach the fox design using the Next button.
    for(const n of solve(stages[0])){await tap(first.tools[n]);await step(390)}
    await step(960);await p.locator('#modal [data-act="next"]:visible').click();
    await p.waitForFunction(()=>JSON.parse(render_game_to_text()).game.level===2);
    const fox=await step(420);
    for(const n of solve(stages[1]).slice(0,2)){
      await move(fox.tools[n]);await p.mouse.down();await step(190);
      await move(fox.canvas);await step(120);await p.mouse.up();await step(387);
    }
    const final=solve(stages[1])[2];await move(fox.tools[final]);await p.mouse.down();
    await step(170);await move(fox.canvas);await step(120);
    const print=await step(30);assert.equal(print.motion,'aligned');
    frame=[.768,.466,.395];
  }
  if(id==='fishing'){
    await tap(first.reel);
    const cast=await step(824);assert.equal(cast.stage,'sink');
    frame=[.424,.519,.218];
  }
  if(id==='shuttle'){
    await p.keyboard.press('Space');
    await until(g=>g.canSmash);
    await p.keyboard.press('l');const hit=await step(210);
    assert.ok(hit.rally>=3);
    frame=[.506,.288,.571];
  }
  if(id==='idol'){
    const b=first.buttons;
    await tap(b.pieces[first.request.dress]);await step(460);
    await tap(b.paint[first.colors.indexOf(first.request.color)]);await step(420);
    await tap(b.tabs[2]);await step(390);
    await tap(b.pieces[first.request.extra]);await step(160);
    await tap(b.go);let g=await step(250);
    for(const n of first.notes.slice(0,6)){
      await step(1000*(n.time-g.clock-.026));await p.keyboard.press('asd'[n.lane]);g=await step(125);
    }
    assert.equal(g.perfects,6);
    frame=[.762,.474,.506];
  }
  if(id==='moto'){
    await p.keyboard.down('w');const jump=await step(4610);
    assert.ok(jump.airborne);
    frame=[.419,.333,.45];
  }
  const data=await p.evaluate(([width,x,y])=>{
    const source=document.querySelector('#board');
    const w=source.width*width,h=w*9/16;
    const l=x*source.width-w/2,t=y*source.height-h/2;
    if(w<960||l<0||t<0||l+w>source.width||t+h>source.height)throw Error('Invalid game canvas crop');
    const card=document.createElement('canvas');
    card.width=960;card.height=540;
    const c=card.getContext('2d');
    c.imageSmoothingQuality='high';
    c.drawImage(source,l,t,w,h,0,0,card.width,card.height);
    return card.toDataURL('image/webp',.91).split(',')[1];
  },frame);
  const bytes=Buffer.from(data,'base64');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.deepEqual(errors,[]);
  await writeFile(new URL(id+'.webp',out),bytes);
  await p.close();console.log(id,bytes.length);
}

try{
  await mkdir(out,{recursive:true});
  for(const id of args.length?args:cards){
    assert.ok(cards.includes(id),'Unknown game '+id);
    await capture(id);
  }
}finally{await browser.close()}
