// Real controls for every loadout and one-credit alignment on an empty wallet.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {catalogue,filename} from '../scripts/pages.mjs';
import {loadouts,chestNames} from '../core/boosters.mjs';
const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.GAME_URL||'http://127.0.0.1:8124/';
const out=process.env.GAME_SHOTS;
const sizes=[[390,844],[320,568],[568,320],[844,390],[375,667],[1366,768]];
assert.equal(catalogue.length,20);
if(out)await mkdir(out,{recursive:true});
const browser=await pw[process.env.ENGINE||'chromium'].launch();
try{
  const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844},hasTouch:true});
  p.setDefaultTimeout(9000);
  p.setDefaultNavigationTimeout(45000);
  const bad=[];
  p.on('pageerror',err=>bad.push(err.message));
  p.on('response',r=>{if(r.status()>=400)bad.push(r.url());});
  const act=name=>p.locator('[data-act="'+name+'"]:visible').last().tap();
  const read=()=>p.evaluate(()=>JSON.parse(render_game_to_text()));
  const shot=async name=>{if(out)await p.screenshot({path:out+'/'+name+'.png'});};
  for(const g of catalogue){
    const {id}=g;
    console.log('Checking '+id+' boosters');
    await p.setViewportSize({width:390,height:844});
    await p.goto(new URL(filename(g),origin).href);
    await p.waitForSelector('#board');
    await p.evaluate(()=>document.fonts.ready);
    const names=await p.locator('.boosters button').evaluateAll(els=>els.map(el=>el.lastChild.textContent));
    assert.equal(names.length,3);
    assert.deepEqual(names,(await import('../games/'+id+'.mjs')).items.en,id);
    assert.deepEqual(await p.locator('.boosters [data-stock]').allTextContents(),['3','3','3']);
    assert.deepEqual(await p.locator('.boosters button').evaluateAll(els=>els.map(el=>el.dataset.tip)),loadouts[id].map(a=>a[1]));
    assert.deepEqual(await p.locator('.boosters button').evaluateAll(els=>els.map(el=>el.dataset.item)),loadouts[id].map(a=>a[0]));
    await shot(id+'-dock');
    await act('shop');
    assert.deepEqual(await p.locator('.stock small').allTextContents(),loadouts[id].map(a=>a[1]));
    await shot(id+'-shop');
    await act('offers');await act('close');assert.equal((await read()).mode,'shop');
    await act('close');await act('offers');
    await p.waitForSelector('.watch');
    assert.equal(await p.locator('.vault h2').textContent(),chestNames[id]);
    assert.deepEqual(await p.locator('.loot span').allTextContents(),['Coins',...names]);
    assert.deepEqual(await p.locator('.loot b').allTextContents(),['+100','+1','+1','+1']);
    for(const [width,height] of sizes){
      await p.setViewportSize({width,height});
      const check=await p.evaluate(()=>{
        const q=s=>document.querySelector(s);
        const visible=[...document.querySelectorAll('#modal button,.loot>div,.loot span,.vault h2,.chest-art img')].every(el=>{
          const r=el.getBoundingClientRect();
          return r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&(!el.matches('button')||el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)));
        });
        const rewards=[...document.querySelectorAll('.loot svg use')];
        return visible&&q('.chest-art img').naturalWidth>0&&rewards.length===4&&rewards.every(node=>node.getBBox().width>25);
      });
      if(id==='puffin'||width===390)await shot(id+'-offer-'+width);
      assert.ok(check,id+' '+width+'×'+height);
    }
    await act('close');
    assert.deepEqual((await read()).inventory,[3,3,3]);
    if(id==='puffin'){
      await p.setViewportSize({width:390,height:844});
      const rect=await p.locator('#boost-0').boundingBox();
      await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);
      await p.mouse.down();await p.waitForSelector('#boost-0.explaining');await p.mouse.up();
      await p.waitForTimeout(110);
      assert.deepEqual((await read()).inventory,[3,3,3]);
      await act('use-2');await act('use-1');
      await p.waitForSelector('.active .duration');
      await act('use-2');await act('use-1');
      await p.waitForTimeout(280);await shot('puffin-active');
      assert.deepEqual((await read()).inventory,[3,2,2]);
      await p.keyboard.press('ArrowRight');await p.evaluate(()=>advanceTime(7300));
      assert.equal(await p.locator('#boost-2 .duration').textContent(),'');
    }
  }
  // Give a fresh test profile one Line Up through the configuration endpoint.
  const v=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  await v.route('**/api/v1/config.json',async route=>{
    const resp=await route.fetch(),rules=await resp.json();
    rules.initial.stock[0]=1;
    await route.fulfill({response:resp,json:rules});
  });
  await v.goto(new URL('velvet-eight.html',origin).href);
  await v.waitForSelector('#board');
  await v.keyboard.press('Space');await v.evaluate(()=>advanceTime(5600));
  await v.evaluate(()=>{
    window.waves=[];
    new MutationObserver(list=>list.forEach(m=>{
      for(const el of m.addedNodes)if(el.matches?.('.tool-wave'))window.waves.push(el.className);
    })).observe(document.querySelector('.boosters'),{childList:true,subtree:true});
  });
  await v.locator('#boost-0').tap();
  await v.waitForFunction(()=>JSON.parse(render_game_to_text()).inventory[0]===0);
  await v.waitForFunction(()=>window.waves.includes('tool-wave focus'));
  await v.keyboard.press('ArrowRight');
  assert.equal(await v.evaluate(()=>JSON.parse(render_game_to_text()).game.aligned),false);
  await v.locator('#boost-0').tap();
  await v.waitForFunction(()=>JSON.parse(render_game_to_text()).game.aligned);
  assert.deepEqual(await v.evaluate(()=>JSON.parse(render_game_to_text()).inventory),[0,3,3]);
  await v.locator('#boost-2').tap();
  await v.waitForFunction(()=>document.activeElement.id==='board'&&JSON.parse(render_game_to_text()).game.preview);
  await v.waitForFunction(()=>!document.querySelector('.tool-wave,.tool-glint'));
  await v.keyboard.press('Space');await v.evaluate(()=>advanceTime(5200));
  assert.equal(await v.evaluate(()=>JSON.parse(render_game_to_text()).game.shots),2);
  await p.goto(new URL('puffin-rush.html',origin).href);
  await p.waitForSelector('#board');
  await p.keyboard.press('Space');
  await p.evaluate(()=>advanceTime(12500));
  await p.waitForSelector('#modal.lose');
  assert.equal(await p.locator('#modal .game-home').count(),0);
  const prior=await read();
  await act('offers');await act('close');
  assert.equal((await read()).mode,'lose');
  await act('offers');await act('watch');
  await p.waitForSelector('#modal.lose',{timeout:14000});
  assert.equal(await p.locator('#modal .game-home').count(),0);
  assert.equal((await read()).coins,prior.coins+100);
  assert.deepEqual((await read()).inventory,prior.inventory.map(n=>n+1));
  assert.equal((await read()).dailyWins,0);
  assert.equal(await p.locator('#modal .result-offer').count(),0);
  await act('restart');
  await p.waitForSelector('#curtain',{state:'hidden'});
  assert.equal((await read()).game.flock,5);
  assert.deepEqual(bad,[]);
  console.log('Checked '+catalogue.length*3+' boosters, '+catalogue.length*sizes.length+' bonus layouts, long press, empty-stock realignment and retry bonuses.');
}finally{await browser.close();}
