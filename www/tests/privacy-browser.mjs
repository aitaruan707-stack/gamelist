// Exercise the production hostname locally. Never send analytics or ad traffic in tests.
import assert from 'node:assert/strict';
import {readFile, mkdir} from 'node:fs/promises';
import {join} from 'node:path';
const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.ENGINE||'chromium';
const base=process.env.GAME_URL||'http://127.0.0.1:8125/';
const out=process.env.GAME_SHOTS;
const {domain,analytics}=JSON.parse(await readFile(new URL('../site.json',import.meta.url)));
const root='https://'+domain;
const browser=await pw[engine].launch();
try {
  if(out)await mkdir(out,{recursive:true});
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const requests=[],errors=[];
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin===root){
      return route.fulfill({response:await route.fetch({url:new URL(url.pathname+url.search,base).href})});
    }
    requests.push(url.href);
    return route.fulfill({status:200,contentType:'application/javascript',body:'/* local stub */'});
  });
  const page=await context.newPage();
  const policy=await context.newPage();
  for(const p of [page,policy]){
    p.setDefaultTimeout(5500);
    p.on('pageerror',e=>errors.push(e.message));
  }
  await page.goto(root+'/games.html');
  await policy.goto(root+'/privacy-policy.html#privacy-choices');
  const status=policy.locator('#analytics-status');
  assert.match(await status.textContent(),/off/);
  const off=policy.getByRole('button',{name:'Keep analytics off'});
  const on=policy.getByRole('button',{name:'Allow analytics'});
  for(const width of [1440,768,320,390]){
    await policy.setViewportSize({width,height:844});
    await policy.evaluate(()=>document.fonts.ready);
    assert.ok(await policy.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.ok(await off.isVisible() && await on.isVisible());
    if(out&&[1440,390].includes(width)){
      await policy.evaluate(()=>scrollTo(0,0));
      await policy.screenshot({path:join(out,engine+'-privacy-'+width+'.png')});
    }
  }
  await off.tap();
  await page.reload();
  assert.deepEqual(requests,[]);
  await page.evaluate(()=>localStorage.setItem('non-analytics-progress','45'));
  await on.tap();
  await page.waitForFunction(()=>window.dataLayer?.some(item=>item[0]==='config'));
  await page.waitForLoadState('networkidle');
  assert.deepEqual(requests,['https://www.googletagmanager.com/gtag/js?id='+analytics]);
  const events=await page.evaluate(()=>window.dataLayer.map(a=>Array.from(a)));
  assert.equal(events[0][2].analytics_storage,'denied');
  assert.equal(events[1][2].analytics_storage,'granted');
  for(const key of ['ad_storage','ad_user_data','ad_personalization'])assert.equal(events[1][2][key],'denied');
  await policy.reload();
  assert.match(await status.textContent(),/on\./);
  await context.addCookies([{name:'_ga',value:'testing',url:root}]);
  await off.tap();
  await page.waitForFunction(id=>window['ga-disable-'+id]===true,analytics);
  assert.equal(await page.evaluate(()=>localStorage.getItem('non-analytics-progress')),'45');
  assert.ok(!(await context.cookies(root)).some(c=>c.name==='_ga'));
  await page.goto(root+'/topics.html');
  assert.equal(requests.length,1);
  await policy.goto(root+'/jelly-orchard.html');
  await policy.locator('#board').waitFor();
  await policy.getByRole('button',{name:'Demo gift'}).click();
  await policy.getByRole('button',{name:'Watch 5s demo'}).waitFor();
  assert.equal(await policy.locator('#player video').count(),0);
  if(out)await policy.screenshot({path:join(out,engine+'-demo.png')});
  await policy.getByRole('button',{name:'Close',exact:true}).click();
  await policy.locator('footer.detail-end a[href*="#privacy-choices"]').click();
  await policy.waitForURL('**/privacy-policy.html#privacy-choices');
  assert.equal(requests.length,1);
  assert.deepEqual(errors,[]);
  console.log(engine,'privacy, cross-tab consent, opt out, game link and demo disclosure passed');
}finally{await browser.close()}
