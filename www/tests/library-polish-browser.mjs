// Additional library checks for responsive controls, real stills and search recovery.
import assert from 'node:assert/strict';

const pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.ENGINE || 'chromium';
const url = new URL('games.html', process.env.GAME_URL || 'http://127.0.0.1:8125/');
const browser = await pw[engine].launch();
try {
  const p = await browser.newPage({hasTouch:true, reducedMotion:'reduce'});
  p.setDefaultTimeout(5000);
  await p.goto(url.href);
  const input = p.locator('#game-query');
  await input.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('#match-count').textContent(), '20 games');
  assert.equal(await p.locator('.library-caption [data-level]:visible').count(),0);
  for(const width of [320,360,390,625,626,740,741,815,940,941,1050,1051,1200,1440]){
    await p.setViewportSize({width,height:844});
    const errors = await p.evaluate(()=>{
      const rect = sel => document.querySelector(sel).getBoundingClientRect();
      const errors=[];
      const nav = rect(innerWidth<=740?'#menu-toggle':'#main-nav');
      const search = rect('#game-search'), logo=rect('.header-wrap .brand');
      if(search.top>nav.bottom || search.bottom<nav.top || search.left<logo.right ||
        (search.left<nav.right && search.right>nav.left))errors.push('Navigation and search');
      if(document.documentElement.scrollWidth!==innerWidth)errors.push('Page overflow');
      const filter=rect(innerWidth<=940?'.compact-filter':'.library-filters');
      if(filter.left<rect('.library-heading').right || filter.right>innerWidth)errors.push('Filters');
      for(const item of document.querySelectorAll('[data-game]')) {
        const title=item.querySelector('h2'), info=item.querySelector('.library-details');
        if(title.scrollWidth>title.clientWidth+1 || title.getBoundingClientRect().right>info.getBoundingClientRect().left+1)
          errors.push(title.textContent);
      }
      return errors;
    });
    assert.deepEqual(errors,[],width+'px '+errors.join(', '));
  }
  const picks = p.locator('.pick-switch button');
  assert.equal(await picks.count(),3);
  for(const button of await picks.all()){
    const id = await button.getAttribute('data-choice');
    const image = button.locator('img');
    assert.equal(await image.getAttribute('src'),'/assets/plays/'+id+'.webp');
    await image.evaluate(el=>el.decode());
    await button.press('ArrowRight');
    assert.equal(await button.getAttribute('aria-pressed'),'false');
    assert.equal(await p.locator('[data-choice][aria-pressed=true]').count(),1);
  }
  await p.locator('[data-filter=Racing]').click();
  await input.fill('ping pong');
  assert.equal(await p.locator('#match-count').textContent(),'0 games');
  const recover = p.locator('.no-matches button');
  assert.equal(await recover.textContent(),'Search all genres');
  await recover.click();
  assert.equal(await input.inputValue(),'ping pong');
  assert.equal(await p.locator('[data-game]:visible').getAttribute('data-game'),'ping');
  assert.equal(await p.locator('#match-count').textContent(),'1 game');
  assert.equal(new URL(p.url()).searchParams.get('genre'),null);
  assert.equal(new URL(p.url()).searchParams.get('q'),'ping pong');
  console.log(engine,'library typography, controls, gameplay stills, keyboard selection and search recovery passed');
} finally {
  await browser.close();
}
