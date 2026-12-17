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
  p.setDefaultTimeout(45000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e);});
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
    assert.equal(g.started,false);
    await use(1);
    assert.equal((await state()).shield,true);
    // Submit time-critical inputs from the animation frame on which the
    // action becomes available. Only public DOM controls receive input.
    await p.evaluate(()=>{
      const steer=type=>document.querySelector('#board').dispatchEvent(new KeyboardEvent(type,{key:'ArrowRight',bubbles:true}));
      let firstJump=false,rotating=false,released=false;
      function playFrame(){
        const s=JSON.parse(render_game_to_text()).game;
        if(!firstJump&&s.air>.08){
          firstJump=true;
          document.querySelector('[data-act="use-2"]').click();
        }
        if(!rotating&&s.x>1150&&s.airborne){steer('keydown');rotating=true;}
        if(rotating&&!released&&s.rotation>=5.04){steer('keyup');released=true;}
        if(!released&&s.elapsed<9)requestAnimationFrame(playFrame);
      }
      requestAnimationFrame(playFrame);
    });
    await p.keyboard.down('ArrowUp');
    await until(()=>JSON.parse(render_game_to_text()).game.rotation>=2.72);
    await snap('action');
    await until(()=>JSON.parse(render_game_to_text()).game.elapsed>5.57);
    const land=await state();
    assert.equal(land.nitro,.5);assert.equal(land.crashes,0);
    await tap(land.buttons.boost);
    await wait(200);
    assert.ok((await state()).boost>0);
    await use(0);
    await until(()=>JSON.parse(render_game_to_text()).game.elapsed>=7.9);
    await p.keyboard.up('ArrowUp');
    const result=await read();
    console.log(slug,result.game.report,result.inventory);
    assert.equal(result.game.crashes,0);
    assert.ok(result.game.checkpoint>0&&result.game.nitro===1);
    assert.equal(result.game.flips,1);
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
try{await play('moto','mesa-moto');}finally{await browser.close();}
