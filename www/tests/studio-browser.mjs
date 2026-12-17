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
  p.setDefaultTimeout(35000);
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

    const act=name=>p.locator('[data-act="'+name+'"]:visible').last().tap();
    if(id==='stamp'){
      await tap(g.tools[1]);await wait(710);await snap('action');
      await tap(g.tools[0]);
    }else{
      const {buttons:b,request:q}=g;
      const select=async pt=>{await tap(pt);await wait(365);};
      await select(b.pieces[q.dress]);await select(b.tabs[0]);await select(b.pieces[1]);
      await select(b.tabs[2]);await select(b.pieces[q.extra]);await select(b.paint[g.colors.indexOf(q.color)]);
      await snap('styled');assert.equal((await state()).matches,3);
      await tap(b.go);
      assert.equal((await state()).phase,'show');
      for(const [i,n] of g.notes.entries()){
        await p.waitForFunction(time=>JSON.parse(render_game_to_text()).game.clock>=time-.055,n.time);
        if(i%2)await p.keyboard.press('asd'[n.lane]);else await tap([g.lanes[n.lane],g.line]);
        if(i===2)await snap('action');
      }
    }
    await p.waitForSelector('#modal.win');await wait(1300);await snap('win');
    assert.equal(await p.locator('#modal .game-home').count(),0);
    const before=await read();
    assert.equal(before.games[id].stars[1],3);
    assert.equal(before.coins,180);
    if(id==='stamp'){
      await act('offers');await wait(1180);await snap('offer');await act('watch');
      await p.waitForSelector('.prizes');await wait(500);await snap('reward');
      await p.waitForSelector('.fly');await wait(515);await snap('flight');
      await p.waitForSelector('#modal.win');await wait(780);
      assert.equal(await p.locator('#modal .game-home').count(),0);
      const payout=await read();assert.equal(payout.coins,280);
      assert.equal(payout.rewards,1);assert.deepEqual(payout.inventory,[4,4,4]);
    }
    await act('next');await wait(800);
    const result=await read();
    console.log(slug,result.level,result.coins,result.inventory);
    assert.equal(result.level,2);
    assert.deepEqual(errors,[]);
    if(record){
      const {offset,end,data}=await p.evaluate(()=>window.endAudio());
      await writeFile(dir+'/'+slug+'.json',JSON.stringify({offset,end}));
      await writeFile(dir+'/'+slug+'-audio.webm',Buffer.from(data,'base64'));
      console.log('Recorded',slug,'offset',offset,'end',end);
    }
    await p.setViewportSize({width:1100,height:623});
    await p.reload();await p.waitForSelector('#board');await wait(400);
    await snap('wide');
    const saved=await read();
    assert.deepEqual(saved.inventory,result.inventory);assert.equal(saved.coins,result.coins);
    assert.equal(saved.level,2);assert.deepEqual(errors,[]);
  }finally{
    await ctx.close();
    if(video){await video.saveAs(dir+'/'+slug+'-play.webm');await video.delete();}
  }
}
try{
  for(const [id,slug] of [['stamp','petal-press'],['idol','nova-encore']]){
    if(!process.env.GAME_ID||process.env.GAME_ID===id)await play(id,slug);
  }
}finally{await browser.close();}
