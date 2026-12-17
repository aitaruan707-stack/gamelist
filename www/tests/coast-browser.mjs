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
  try{
    await p.goto(new URL(slug+'.html',base).href);
    await p.waitForSelector('#board');await p.evaluate(()=>document.fonts.ready);
    await wait(600);await snap('ready');
    const first=await read(),g=first.game;
    assert.equal(first.mode,id);

    const until=predicate=>p.waitForFunction(predicate);
    if(id==='stunt'){
      await tap(g.lanes[g.upcoming[0].preferred+1]);
      await wait(200);await use(0);await wait(270);await use(1);await wait(320);await use(2);
      await until(()=>JSON.parse(render_game_to_text()).game.gems>=1);
      const takeRamp=await state();
      assert.ok(takeRamp.upcoming[0].ramp);
      await tap(takeRamp.lanes[1+takeRamp.upcoming[0].preferred]);
      await until(()=>JSON.parse(render_game_to_text()).game.airborne);
      const air=await state();
      await tap(air.lanes[air.upcoming[0].preferred+1]);
      await wait(410);await snap('action');
      await until(()=>JSON.parse(render_game_to_text()).game.flips===1);
      const land=await state();
      await tap(land.lanes[land.upcoming[0].preferred+1]);
      await until(()=>JSON.parse(render_game_to_text()).game.turbo===0);
      await tap(land.nitroButton);await wait(910);
      const raced=await state();
      assert.ok(raced.nitro>0&&raced.gems>=3&&raced.shield&&raced.health===3);
    }else if(id==='tide'){
      await tap(g.guideTarget);await wait(400);
      await tap((await state()).guideTarget);
      await until(()=>JSON.parse(render_game_to_text()).game.hp<100);
      await use(0);await wait(240);assert.equal((await state()).hp,100);
      await use(1);await wait(380);await use(2);await wait(200);
      await tap(g.volleyTarget);
      await until(()=>JSON.parse(render_game_to_text()).game.balls.some(b=>b.volley&&b.damage===4));
      await wait(95);await snap('action');
      await until(()=>!JSON.parse(render_game_to_text()).game.balls.some(b=>b.volley));
      const volley=await state();
      assert.ok(volley.cooldown&&volley.ward&&volley.gale&&volley.saved);
      for(let i=0;i<11;i++){
        if((await read()).mode!=='tide')break;
        await tap((await state()).guideTarget);await wait(279);
      }
      await wait(435);assert.ok((await state()).collected>0);
    }else{
      await tap(g.reel);
      for(let turn=0;turn<19;turn++){
        const f=await state();
        if(f.phase==='dock')break;
        const nearest=f.fish.filter(a=>a.y<f.depth+9&&Math.abs(a.y-f.hy)<109&&
          (f.phase==='rise'?f.hy-a.y:a.y-f.hy)>-12).sort((a,b)=>Math.abs(a.x-f.hx)-Math.abs(b.x-f.hx))[0];
        if(nearest)await tap([nearest.x,nearest.y]);
        if(turn===6)await snap('action');
        await wait(133);
      }
      await until(()=>JSON.parse(render_game_to_text()).game.phase==='dock');
      const sold=await state();
      assert.ok(sold.caught>0&&sold.earned>0);
      if(sold.cash>=sold.upgrades[0].cost){
        await tap(sold.upgrades[0].target);await wait(290);
        assert.ok((await state()).depth>g.depth);
      }
      await use(1);await wait(340);await use(2);await wait(350);
      assert.equal((await state()).capacity,g.capacity+3);
      await tap(g.reel);await wait(670);await use(0);
      await until(()=>JSON.parse(render_game_to_text()).game.phase==='dock');
      await wait(1050);
      const final=await state();
      assert.ok(final.earned>sold.earned&&final.casts===2&&!final.rush&&!final.net);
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
  for(const [id,slug] of [['stunt','nitro-skyline'],['tide','tempest-tails'],['fishing','finfolk-bay']]){
    if(!process.env.GAME_ID||process.env.GAME_ID===id)await play(id,slug);
  }
}finally{await browser.close();}
