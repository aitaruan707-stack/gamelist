// Optional E2E test in a new browser context. Expects local serve.mjs and the default demo ad.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {catalogue,filename} from '../scripts/pages.mjs';
import {chapterName} from '../core/round.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.GAME_URL||'http://127.0.0.1:8124/';
const out=process.env.GAME_SHOTS;
const initialGauges={
  jelly:['50%','100%'],mahjong:['0%','100%'],defense:['33%','100%'],prism:['0%','100%'],
  velvet:['0%','0%'],puffin:['0%','16%'],glowcap:['0%','100%'],sunbay:['0%','0%'],
  wild:['42%','100%'],hoard:['0%','0%'],ping:['0%','0%'],padel:['0%','0%'],
  slice:['0%','0%'],stunt:['0%','100%'],tide:['0%','100%'],stamp:['0%','100%'],
  fishing:['0%','0%'],shuttle:['0%','0%'],idol:['0%','0%'],moto:['0%','0%']
};
assert.equal(catalogue.length,20);
assert.deepEqual(Object.keys(initialGauges).sort(),catalogue.map(g=>g.id).sort());
if(out)await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--disable-gpu']});
try{
  const page=await browser.newPage({locale:'zh-CN',hasTouch:true,viewport:{width:390,height:844}});
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(45000);
  const errors=[];
  // Keep the host language Chinese to catch regressions in the English release.
  await page.addInitScript(()=>{
    window.unexpectedText=[];
    const draw=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(text,...args){
      // A single traditional tile face can be a Chinese character.
      if(String(text).length>1&&/[\u3400-\u9fff]/u.test(text)&&unexpectedText.length<10)unexpectedText.push(text);
      return draw.call(this,text,...args);
    };
  });
  async function english(){
    const result=await page.evaluate(()=>[document.documentElement.lang,document.body.innerText,...window.unexpectedText]);
    assert.equal(result[0],'en');
    assert.doesNotMatch(result.slice(1).join(''),/[\u3400-\u9fff]/u);
  }
  function failure(message){
    const detail=page.url()+' '+message;
    errors.push(detail);console.error(detail);
  }
  page.on('pageerror',e=>failure(e.message));
  page.on('console',e=>{if(e.type()==='error')failure(e.text()+' '+e.location().url);});
  page.on('response',r=>{if(r.status()>=400)failure(r.status()+' '+r.url());});
  const screenshot=async name=>{await english();if(out)await page.screenshot({path:out+'/'+name+'.png'});};
  const tap=action=>page.locator('[data-act="'+action+'"]:visible').last().tap();
  const read=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()));
  const gauges=()=>page.locator('.meter i').evaluateAll(els=>els.map(el=>el.style.getPropertyValue('--fill')));
  const ready=()=>page.waitForSelector('#board');
  const point=(x,y)=>page.evaluate(([x,y])=>{
    const b=document.querySelector('#board').getBoundingClientRect();
    const [u,v]=window.gameScreenPoint(x,y);
    return [b.x+u,b.y+v];
  },[x,y]);
  const touch=async (x,y)=>page.touchscreen.tap(...await point(x,y));
  async function open(g,legacy=false){
    await page.goto(new URL(filename(g,legacy),url).href);
    await ready();
    const state=await read();
    assert.equal(state.mode,g.id);
    assert.equal(state.lang,'en');
    assert.ok(page.url().endsWith('/'+filename(g)));
    await english();
    assert.deepEqual(Object.keys(state.games),[g.id]);
    assert.equal(state.hud.length,2);
    for(const value of state.hud){
      assert.match(value,/\d/,g.id);assert.doesNotMatch(value,/undefined|NaN/,g.id);
    }
    assert.equal(await page.locator('h1').textContent(),g[state.lang].name);
    assert.equal(await page.locator('#lobby,[data-act=home]').count(),0);
  }
  async function layout(w,h,id){
    await page.setViewportSize({width:w,height:h});
    await page.waitForTimeout(180);
    const rects=await page.evaluate(()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect().toJSON();
      return {board:rect('#board'),top:rect('.top'),tools:rect('.tools'),
        overflow:document.body.scrollWidth-innerWidth,
        buttons:[...document.querySelectorAll('.top .game-home, .details-jump, header button, .boost, .top .brand, .stats span')].map(el=>el.getBoundingClientRect().toJSON()).filter(r=>r.width>1)};
    });
    assert.equal(rects.overflow,0);
    assert.equal(rects.board.width,w);
    assert.equal(rects.top.bottom,rects.board.top);
    assert.equal(rects.board.bottom,rects.tools.top);
    assert.equal(rects.tools.bottom,h);
    for(const r of rects.buttons)assert.ok(r.left>=0&&r.right<=w+1&&r.top>=0&&r.bottom<=h+1,'cropped '+id+' '+w+' '+JSON.stringify(r));
    assert.ok(rects.board.height>h*.60);
    if(h>500){
      const bottoms=await page.locator('.boost').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().bottom));
      assert.ok(Math.max(...bottoms)-Math.min(...bottoms)<1,'booster baselines drifted');
    }
    if([390,1366,844,320].includes(w))await screenshot(id+'-'+w);
  }
  const [jelly,mahjong,defense]=catalogue;
  await page.goto(url);
  await english();
  assert.equal(await page.locator('.spotlight').count(),catalogue.length);
  await screenshot('platform-home');
  await page.getByRole('link',{name:'Browse games'}).tap();
  await page.waitForURL(new URL('games.html',url).href);
  await screenshot('platform-games');
  for(const game of catalogue){
    console.log('Opening '+game.id+' from the catalogue');
    await page.getByRole('link',{name:'Play '+game.en.name,exact:true}).tap();
    await ready();await english();
    assert.equal((await read()).mode,game.id);
    assert.ok(await page.locator('.top .game-home').isVisible());
    await page.locator('.details-jump').tap();
    await page.waitForFunction(()=>window.scrollY>0);
    assert.equal(await page.locator('#detail-title').innerText(),game.en.name);
    await page.locator('.detail-nav .back-to-game').tap();
    await page.waitForFunction(()=>window.scrollY===0);
    await tap('pause');
    await page.locator('#modal').getByRole('link',{name:'Games',exact:true}).tap();
    await page.waitForURL(new URL('games.html',url).href);
  }
  for(const g of catalogue){
    console.log('Checking '+g.id);
    await open(g,true);
    const initial=await read();
    assert.equal(initial.coins,150);
    assert.deepEqual(initial.inventory,[3,3,3],g.id);
    for(const [w,h] of [[320,568],[844,390],[1366,768],[390,844]])await layout(w,h,g.id);
    assert.deepEqual(await gauges(),initialGauges[g.id],g.id);
    await tap('help');assert.ok(await page.locator('#modal #guide').isVisible());await english();
    const topics=page.locator('#guide details');
    assert.equal(await topics.count(),3);
    assert.ok(await topics.first().locator('p').isVisible());
    await topics.nth(1).locator('summary').tap();
    assert.ok(await topics.nth(1).locator('p').isVisible());
    assert.equal(await page.locator('#guide details[open]').count(),1);
    await tap('close');
    assert.ok(await page.evaluate(()=>document.activeElement===document.querySelector('#board')));
    await tap('levels');
    for(let i=0;i<5;i++){
      if(i)await tap('more');
      assert.equal(await page.locator('#modal .scene div').textContent(),chapterName(g.id,i,en=>en));
      assert.deepEqual(await page.locator('#modal .stage').evaluateAll(rows=>rows.map(b=>b.dataset.act)),
        Array.from({length:10},(_,j)=>'stage-'+(10*i+j+1)),g.id);
    }
    assert.ok(await page.locator('[data-act="stage-50"]').isDisabled());
    await screenshot(g.id+'-levels');await tap('close');
    if(g===jelly){
      await tap('pause');await tap('daily');await tap('claim');await tap('close');
      assert.equal((await read()).coins,175);
      await tap('shop');await tap('buy-1');await tap('close');assert.equal((await read()).coins,120);
      await page.mouse.move(...await point(230,262));await page.mouse.down();
      await page.mouse.move(...await point(255,262));await page.mouse.up();
      assert.equal((await read()).game.cuts,0);
      await page.mouse.move(...await point(62,262));await page.mouse.down();
      await page.mouse.move(...await point(419,262),{steps:5});
      assert.equal((await read()).game.preview.pieces,2);
      await page.mouse.up();
      await page.waitForSelector('#modal.win');assert.equal((await read()).games.jelly.unlocked,2);
      assert.match(await page.locator('.report').textContent(),/% even/);
      await page.waitForTimeout(700);await screenshot('jelly-result');
      await tap('next');await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).level===2);
      await tap('levels');await tap('stage-1');
    }else if(g===mahjong){
      await page.evaluate(()=>advanceTime(8000));
      assert.equal((await read()).game.seconds,110);
      await touch(203,143);
      assert.equal((await read()).game.started,false);
      await screenshot('mahjong-blocked');
      await touch(169,225);await touch(317,225);await page.waitForTimeout(500);
      assert.match((await read()).hud[0],/1\/13/);
      assert.equal((await gauges())[0],'8%');
      await tap('use-1');await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).hud[0].includes('0/13'));
      assert.deepEqual((await read()).inventory,[3,2,3]);
      assert.equal((await gauges())[0],'0%');
    }else if(g===defense){
      await touch(112,195);
      await page.mouse.move(...await point(112,195));await page.mouse.down();await page.waitForTimeout(520);
      assert.equal((await read()).game.towerPreview,0);
      await page.mouse.up();
      assert.equal((await read()).game.shards,25);
      await touch(368,195);await touch(350,515);
      await touch(299,519);
      await page.waitForFunction(()=>JSON.parse(render_game_to_text()).game.enemies.some(e=>e.chill>0));
      await page.keyboard.press('q');
      await page.waitForFunction(()=>JSON.parse(render_game_to_text()).game.shatters>0);
      await screenshot('defense-shatter');
      assert.equal((await read()).game.towers[0].tier,1);
      await layout(844,390,'battle');assert.equal((await read()).game.towers[0].tier,1);
      await layout(390,844,'battle');
      await tap('offers');await english();await tap('watch');await page.waitForSelector('video');await english();
      await page.waitForTimeout(500);await tap('close');await page.waitForSelector('#curtain',{state:'hidden'});
      assert.equal((await read()).coins,150);assert.equal((await read()).rewards,0);
      await tap('offers');await english();await tap('watch');await page.waitForSelector('video');await english();
      const held=(await read()).game.wave;
      await page.waitForSelector('.prizes');await page.waitForTimeout(510);await screenshot('won');
      assert.equal((await read()).game.wave,held);
      await page.waitForTimeout(780);await screenshot('flight');
      await page.setViewportSize({width:844,height:390});
      await page.waitForSelector('.prizes',{state:'detached'});
      assert.equal((await read()).coins,250);
      assert.equal(await page.locator('#balance').textContent(),'250');
      assert.deepEqual((await read()).inventory,[4,4,4]);
      await layout(390,844,'post-reward');
    }
    await tap('pause');await tap('settings');await english();assert.equal(await page.locator('#modal a').count(),0);
    await tap('close');await open(g);
    assert.equal((await read()).lang,'en');
    await layout(320,568,g.id+'-en');
  }
  await open(jelly,false);assert.equal((await read()).level,2);
  assert.deepEqual((await read()).inventory,[3,4,3]);
  await open(mahjong,false);assert.deepEqual((await read()).inventory,[3,2,3]);
  await open(defense,false);assert.equal((await read()).rewards,1);
  assert.equal((await read()).coins,250);
  assert.deepEqual(errors,[]);
  console.log('Passed '+catalogue.length+' English entries, bookmark redirects, full-viewport layout and rotation, purchases, progression, controls, rewards, and save isolation.');
}finally{await browser.close();}
