import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8125/';
const dir=process.env.GAME_SHOTS,record=!!(dir&&process.env.GAME_VIDEO);
if(dir)await mkdir(dir,{recursive:true});
const browser=await pw[process.env.ENGINE||'chromium'].launch({executablePath:process.env.BROWSER_PATH});
const size={width:432,height:864};
import {captureAudio} from './game-audio.mjs';
async function play(id,slug){
  const ctx=await browser.newContext({viewport:size,hasTouch:true,recordVideo:record?{dir,size}:undefined});
  const p=await ctx.newPage(),video=p.video(),errors=[];
  p.setDefaultTimeout(8000);
  p.on('pageerror',e=>errors.push(e.message));
  if(record)await p.addInitScript(captureAudio);
  const wait=ms=>p.waitForTimeout(ms);
  const read=()=>p.evaluate(()=>JSON.parse(window.render_game_to_text()));
  const state=async()=>(await read()).game;
  const point=xy=>p.evaluate(([x,y])=>{
    const b=document.querySelector('#board').getBoundingClientRect(),[a,t]=window.gameScreenPoint(x,y);
    return [a+b.x,t+b.y];
  },xy);
  const tap=async xy=>p.touchscreen.tap(...await point(xy));
  const use=i=>p.locator('[data-act="use-'+i+'"]:visible').last().tap();
  const snap=async key=>{if(dir)await p.screenshot({path:dir+'/'+slug+'-'+key+'.png'});};
  async function drag(a,b){
    await p.mouse.move(...await point(a));await p.mouse.down();
    await p.mouse.move(...await point(b),{steps:9});await p.mouse.up();
  }
  try{
    await p.goto(new URL(slug+'.html',base).href);
    await p.waitForSelector('#board');await p.evaluate(()=>document.fonts.ready);
    await wait(600);await snap('ready');
    const first=await read(),g=first.game;
    assert.equal(first.mode,id);
    if(id==='wild'){
      await drag(g.slots[1],g.slots[2]);await wait(360);
      await drag(g.slots[4],g.slots[7]);await wait(410);
      assert.equal((await state()).merges,2);
      await tap(g.cards[1]);await wait(290);await use(0);await wait(370);
      await tap(g.cards[0]);await wait(300);await tap(g.start);
      await wait(260);await use(2);await wait(830);
      await p.waitForFunction(()=>JSON.parse(render_game_to_text()).game.pack.some(a=>!a.rival&&a.hp>0&&a.hp<a.max));
      await use(1);await wait(480);await snap('action');await wait(1520);
      assert.notEqual((await state()).phase,'prep');
    }else if(id==='hoard'){
      await use(0);await wait(230);
      await tap([105,343]);await wait(520);await tap([95,156]);await wait(920);
      await use(2);await wait(380);await use(1);await wait(700);
      assert.ok((await state()).stored>0);
      await tap(g.buttons[2]);await wait(320);await tap([336,151]);await wait(890);
      await snap('action');await tap([356,341]);await wait(760);
      await tap(g.vaults[2]);await wait(440);await tap(g.vaults[0]);await wait(1230);
      assert.ok((await state()).tiers[2]);
    }else{
      const [x,y]=g.center;
      for(let i=0;i<6;i++){await tap([x+45*Math.sin(i*2),y+39*Math.cos(i*2)]);await wait(135);}
      assert.equal((await state()).charge,6);
      await wait(370);await drag([x-151,y+70],[x+152,y-81]);
      assert.equal((await state()).cuts,1);
      await wait(750);await use(2);await wait(280);await use(0);await wait(310);
      await tap(g.center);await wait(250);await tap(g.center);await wait(140);
      await snap('action');await use(1);await wait(790);await tap(g.buttons[1]);await wait(450);
      await tap(g.center);await wait(240);await tap(g.center);await wait(990);
      assert.ok((await state()).tiers[1]);
    }
    const result=await read();
    console.log(slug,result.game.report,result.inventory);
    assert.deepEqual(result.inventory,first.inventory.map(n=>n-1));
    assert.deepEqual(errors,[]);
    if(record){
      const {offset,end,data}=await p.evaluate(()=>window.endAudio());
      await writeFile(dir+'/'+slug+'.json',JSON.stringify({offset,end}));
      await writeFile(dir+'/'+slug+'-audio.webm',Buffer.from(data,'base64'));
      console.log('Recorded',slug,'offset',offset,'end',end);
    }else{
      await p.setViewportSize({width:1100,height:623});await wait(290);await snap('wide');assert.deepEqual(errors,[]);
    }
  }finally{
    await ctx.close();
    if(video){await video.saveAs(dir+'/'+slug+'-play.webm');await video.delete();}
  }
}
try{
  for(const [id,slug] of [['wild','wildheart-valley'],['hoard','vault-vortex'],['slice','sugar-shatter']]){
    if(!process.env.GAME_ID||process.env.GAME_ID===id)await play(id,slug);
  }
}finally{await browser.close();}
