// Play the changed gestures against actual canvas hit regions on both layouts.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.ENGINE||'chromium',out=process.env.GAME_SHOTS;
const base=process.env.GAME_URL||'http://127.0.0.1:8125/';
if(out)await mkdir(out,{recursive:true});
const browser=await pw[engine].launch();
const fixtures={wild:'wildheart-valley',slice:'sugar-shatter',tide:'tempest-tails',defense:'corgi-crystal-guard',idol:'nova-encore'};
try{
  for(const [id,slug] of Object.entries(fixtures)){
    if(process.env.GAME_ID&&id!==process.env.GAME_ID)continue;
    const errors=[];
    for(const [width,height] of [[390,844],[1240,754]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:true});
      page.on('pageerror',e=>errors.push(e.message));
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
      await page.addInitScript(()=>{
        const audio=(window.AudioContext||window.webkitAudioContext).prototype;
        const create=audio.createOscillator;
        window.voices=0;
        audio.createOscillator=function(...args){window.voices++;return create.apply(this,args);};
        const frame=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=callback=>callback.name==='tick'?0:frame(callback);
      });
      await page.goto(new URL(slug+'.html',base).href);
      await page.waitForSelector('#board');
      const step=(ms=17)=>page.evaluate(ms=>{advanceTime(ms);return JSON.parse(render_game_to_text()).game;},ms);
      const pos=pt=>page.evaluate(([x,y])=>{
        const b=document.querySelector('#board').getBoundingClientRect(),[u,v]=gameScreenPoint(x,y);
        return [u+b.left,v+b.top];
      },Array.isArray(pt)?pt:[pt.x,pt.y]);
      const tap=async pt=>page.touchscreen.tap(...await pos(pt));
      const snap=async (postfix='')=>{
        if(out)await page.screenshot({path:join(out,[engine,id,width].join('-')+postfix+'.png')});
      };
      await page.evaluate(()=>document.fonts.ready);
      const s=await step(360);
      if(id==='wild'){
        const [a,b]=[s.slots[1],s.slots[2]];
        await page.mouse.move(...await pos(a));await page.mouse.down();await page.mouse.move(...await pos(b),{steps:4});await page.mouse.up();
        const merged=await step(130);assert.equal(merged.merges,1);await snap('-merge');
        await tap(merged.undo);assert.equal((await step()).merges,0);
        await tap(s.start);let contact=false,guard=false;
        for(let i=0;i<120;i++){
          const a=await step(34);
          if(a.incoming&&!guard){await tap(a.guard);guard=true;}
          if(a.blocks>0){contact=true;break;}
        }
        assert.ok(contact);await snap();
      }
      if(id==='slice'){
        const [x,y]=s.center;
        await page.mouse.move(...await pos(s.center));await page.mouse.down();
        assert.ok(await page.evaluate(()=>window.voices>0),'sound should start on the first strike');
        assert.equal((await step(1340)).charge,6);
        await snap('-charged');
        await page.mouse.move(...await pos([x+134,y+49]),{steps:6});await page.mouse.up();
        await tap(s.center);
        const broken=await step(177);assert.equal(broken.cuts,1);assert.ok(broken.queued);
        await snap();assert.equal((await step(360)).taps,7);
      }
      if(id==='tide'){
        await tap(s.guideTarget);await step(650);await tap(s.chartButton);
        const chart=await step();assert.equal(chart.chartOpen,true);await snap();
        assert.equal((await step(2500)).elapsed,chart.elapsed);
        await tap(chart.portChart);
        const sail=await step(100);assert.equal(sail.chartOpen,false);
        assert.equal(sail.destination?.y,s.home.y);await snap('-return');
      }
      if(id==='defense'){
        const tower=s.towers[0];
        await page.mouse.move(...await pos(tower));await page.mouse.down();
        const preview=await step(450);
        assert.ok(preview.coverage>0);await snap();await page.mouse.up();
        await tap(s.startWave);
        await page.mouse.move(...await pos(s.hero));await page.mouse.down();
        const [x,y]=await pos(s.hero);
        await page.mouse.move(x+62,y,{steps:5});
        await tap((await step(130)).stances.frost);
        const result=await step(125);
        assert.equal(result.stance,'frost');assert.equal(result.joystick,true);
        await snap('-frost');await page.mouse.up();
      }
      if(id==='idol'){
        await tap(s.buttons.music);
        await page.waitForFunction(()=>JSON.parse(render_game_to_text()).game.music);
        await step(100);await snap('-music');await tap(s.buttons.go);
        for(const [i,n] of s.notes.entries()){
          const now=await step(0);await step(1000*(n.time-now.clock));
          await tap([s.lanes[n.lane],s.line]);
          const after=await step(38);assert.equal(after.perfects,i+1);
          if(i===4)await snap();
        }
      }
      await page.close();
    }
    assert.deepEqual(errors,[]);console.log(engine,id,'phone and landscape passed');
  }
}finally{await browser.close();}
