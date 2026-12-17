import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';

const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.ENGINE||'chromium';
const browser=await pw[engine].launch({executablePath:process.env.BROWSER_PATH});
const base=process.env.GAME_URL||'http://127.0.0.1:8124/';
const out=process.env.GAME_SHOTS;
if(out)await mkdir(out,{recursive:true});
try{
  for(const [id,name] of [['ping','spin-harbor'],['padel','riviera-padel'],['shuttle','feather-flight']]){
    if(process.env.GAME_ID&&process.env.GAME_ID!==id)continue;
    const p=await browser.newPage({viewport:{width:432,height:864},hasTouch:true}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    // Intercept only the game's recurring tick. Screenshots, taps and layout can
    // take arbitrarily long without advancing a rally between two test inputs.
    await p.addInitScript(()=>{
      const frame=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=callback=>{
        if(callback.name!=='tick')return frame(callback);
        window.matchClockPaused=true;
        return 0;
      };
    });
    const read=()=>p.evaluate(()=>JSON.parse(render_game_to_text()));
    const state=async()=>(await read()).game;
    const snap=async suffix=>{if(out)await p.screenshot({path:out+'/'+engine+'-'+name+'-'+suffix+'.png'});};
    const tap=async ({x,y})=>{
      const [u,v]=await p.evaluate(([x,y])=>{
        const b=document.querySelector('#board').getBoundingClientRect(),pt=gameScreenPoint(x,y);
        return [pt[0]+b.x,pt[1]+b.y];
      },[x,y]);
      await p.touchscreen.tap(u,v);
    };
    await p.goto(new URL(name+'.html',base).href);
    await p.waitForSelector('#board');await p.waitForFunction(()=>window.matchClockPaused);
    await p.evaluate(()=>document.fonts.ready);
    await p.evaluate(()=>advanceTime(400));
    const first=await read();
    assert.equal(first.mode,id);
    assert.equal(first.game.phase,'serve');
    await snap('portrait');
    if(id!=='ping'){
      const left=first.field.width/first.field.height*325;
      const active=id==='padel'?'tennis':'quick';
      assert.equal(first.game.court,active);
      await tap({x:left+60,y:32});
      const alternate=await state();
      assert.equal(alternate.court,id==='padel'?'padel':'full');
      if(id==='shuttle')assert.equal(alternate.goal,21);
      assert.deepEqual(alternate.score,[0,0]);
      await p.evaluate(()=>advanceTime(50));await snap('alternate');
      await tap({x:left-60,y:32});
      assert.equal((await state()).court,active);
    }
    const boost=async i=>p.locator('[data-act="use-'+i+'"]:visible').last().tap();
    await boost(0);await boost(0);
    assert.equal((await read()).inventory[0],first.inventory[0]-1);
    await tap(first.game.buttons[0]||first.game.ball.screen);
    const serve=await state();
    assert.equal(serve.phase,'play');
    await boost(2);
    assert.deepEqual((await state()).ball,serve.ball,name+' advanced without advanceTime');
    let returned=false,focus=false;
    for(let j=0;j<140;j++){
      const s=await state();
      if(s.phase==='point')break;
      if(s.turn===1&&s.phase==='play'){
        if(!focus){await boost(1);focus=true;}
        if(id==='ping'&&s.intercept)await tap(s.intercept);
        else if(s.canSmash)await tap(s.buttons[2]);
        else if(s.canHit)await tap(s.buttons[0]);
      }
      if(s.rally>=3&&!returned){returned=true;await snap('return');}
      await p.evaluate(()=>advanceTime(130));
    }
    const result=await read();
    assert.ok(returned||result.game.rally>=3,name+' needs a legal return');
    assert.equal(result.game.score[0]+result.game.score[1],1);
    assert.deepEqual(result.inventory,first.inventory.map(n=>n-1));
    await p.setViewportSize({width:1100,height:650});
    await p.waitForFunction(()=>JSON.parse(render_game_to_text()).field.width===1100);
    await p.evaluate(()=>advanceTime(1250));await snap('landscape');
    for(let i=0;i<520;i++){
      const s=await state();
      if(s.phase==='done')break;
      if(s.phase==='serve'&&s.turn===1)await tap(s.buttons[0]||s.ball.screen);
      if(s.phase==='play'&&s.turn===1){
        if(id==='ping')await tap({x:s.intercept.x+(s.cpu.x>=0?68:-68),y:s.intercept.y});
        else if(s.canSmash)await tap(s.buttons[2]);
        else if(s.canHit)await tap(s.buttons[id==='shuttle'&&s.cpu.x>.61?1:0]);
      }
      await p.evaluate(t=>advanceTime(t),s.phase==='point'?1190:s.turn===-1?455:id==='ping'?275:112);
    }
    await p.waitForSelector('#modal.win',{timeout:5000});
    if(out)await p.waitForTimeout(720);
    await snap('win');
    await p.locator('[data-act="next"]:visible').last().tap();
    await p.waitForFunction(()=>JSON.parse(render_game_to_text()).game.level===2);
    assert.equal((await state()).phase,'serve');
    assert.deepEqual(errors,[]);
    console.log(name,'first point',result.game.score,result.game.best,result.game.last,'next level',(await state()).level);
    await p.close();
  }
}finally{await browser.close();}
