// Check keyboard, pointer and touch search without changing a real browser profile.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';

const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.ENGINE||'chromium';
const base=process.env.GAME_URL||'http://127.0.0.1:8125/';
const out=process.env.GAME_SHOTS;
if(out)await mkdir(out,{recursive:true});
const browser=await pw[engine].launch();
try {
  const p=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(5500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const query=p.locator('#site-query'), menu=p.locator('#menu-toggle');
  const options=p.locator('#site-results [role="option"]');
  const load=async()=>{
    await p.goto(base,{waitUntil:'domcontentloaded'});
    await p.evaluate(()=>document.fonts.ready);
  };
  const snap=async label=>{if(out)await p.screenshot({path:join(out,engine+'-home-search-'+label+'.png')})};
  await load();
  assert.equal(await query.getAttribute('aria-expanded'),'false');
  for(const width of [1440,1261,1061,1050,911,910,741]){
    await p.setViewportSize({width,height:844});
    await query.fill('jelly');
    const geometry=await p.evaluate(()=>{
      const rect=selector=>document.querySelector(selector).getBoundingClientRect();
      const panel=rect('.home-suggestions');
      return rect('.brand').right<=rect('#main-nav a').left &&
        rect('#main-nav a:last-child').right<=rect('.home-search').left &&
        panel.width>0 && panel.left>=0 && panel.right<=innerWidth && panel.bottom<=innerHeight;
    });
    assert.ok(geometry,'Search overlaps the navigation at '+width);
    if(width===1440||width===741)await snap(''+width);
  }
  assert.match(await options.first().textContent(),/Jelly Orchard/);
  assert.match(await options.nth(1).getAttribute('href'),/^\/guides\//);
  await query.press('ArrowDown');
  assert.equal(await query.getAttribute('aria-activedescendant'),await options.first().getAttribute('id'));
  await query.press('ArrowDown');
  assert.equal(await options.nth(1).getAttribute('aria-selected'),'true');
  await query.press('Escape');
  assert.equal(await query.inputValue(),'jelly');
  assert.equal(await query.getAttribute('aria-expanded'),'false');
  await query.fill('tennis');
  assert.match(await options.first().textContent(),/Riviera Tennis/);
  await query.press('Enter');
  await p.waitForURL('**/games.html?q=tennis');
  await p.waitForFunction(()=>document.querySelectorAll('[data-game]:not([hidden])').length===2);
  assert.equal(await p.locator('#game-query').inputValue(),'tennis');
  await load();
  await query.fill('ping pong');
  await query.press('ArrowDown');
  await query.press('Enter');
  await p.waitForURL('**/spin-harbor.html');
  await load();
  await query.fill('Bamboo Mist Mahjong');
  await query.press('Enter');
  await p.waitForURL('**/bamboo-mist-mahjong.html');
  await load();
  await query.fill('keyboard');
  await query.press('Enter');
  await p.waitForURL('**/guides/keyboard-controls-not-working.html');
  assert.equal(await p.locator('#header-search').getAttribute('action'),'/guides.html');
  await load();
  await query.fill('noSuchGame9876');
  assert.match(await p.locator('#site-summary').textContent(),/No matches/);
  assert.equal(await options.first().getAttribute('href'),'/games.html');
  assert.equal(await options.last().getAttribute('href'),'/guides.html');
  await p.locator('header .brand').focus();
  assert.equal(await query.getAttribute('aria-expanded'),'false');
  for(const width of [740,390,320]){
    await p.setViewportSize({width,height:width===320?418:844});
    await load();
    await menu.tap();
    await query.tap();
    await query.fill('sports');
    assert.equal(await options.filter({hasText:'Play'}).count(),4);
    const panel=await p.locator('.home-suggestions').boundingBox();
    assert.ok(panel.x>=0 && panel.x+panel.width<=width+1 && panel.y+panel.height<=p.viewportSize().height);
    await snap(''+width);
    await query.press('Escape');
    assert.equal(await menu.getAttribute('aria-expanded'),'true');
    await query.fill('badminton');
    await options.first().tap();
    await p.waitForURL('**/feather-flight.html');
  }
  await load();
  await menu.tap();
  await query.fill('touch controls');
  await options.last().tap();
  await p.waitForURL('**/guides.html?q=touch+controls#find');
  assert.equal(await p.locator('#guide-query').inputValue(),'touch controls');
  assert.ok(await p.locator('#guide-results .story:visible').count());
  assert.deepEqual(errors,[]);
  console.log(engine,'home search passed across ten widths, keyboard, touch, matching titles, aliases, categories, guides and empty results');
} finally {
  await browser.close();
}
