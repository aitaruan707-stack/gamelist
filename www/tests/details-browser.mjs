// This suite writes only to its own local server's temporary store.
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({args:['--disable-gpu']});
const dir=await mkdtemp(join(tmpdir(),'zupilo-comments-ui-'));
const port=18739;
const server=spawn(process.execPath,['serve.mjs'],{
  cwd:new URL('../',import.meta.url),env:{...process.env,PORT:String(port),PREVIEW_ALIAS:'',ZUPILO_COMMENTS_FILE:join(dir,'comments.json')}
});
const base='http://127.0.0.1:'+port+'/';
const slug='bamboo-mist-mahjong';
const url=base+slug+'.html';
try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Local preview failed to start')})]);
  const a=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}});
  const b=await browser.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  for(const page of [a,b]){
    page.setDefaultTimeout(6500);
    page.on('pageerror',err=>errors.push(err.message));
  }
  const openComments=async(page,path=url)=>{
    await page.goto(path+'#comments');
    await page.waitForSelector('#comments [data-comments-mode="public"]');
    return page.locator('#comments li');
  };
  await a.goto(base+'games.html');
  await a.getByRole('link',{name:'Bamboo Mist Mahjong details'}).tap();
  await a.waitForURL(url+'#details');
  await a.waitForSelector('#board');
  await a.waitForFunction(()=>scrollY>=innerHeight-1);
  await a.locator('.detail-home').tap();
  await a.waitForURL(base);
  await a.locator('.spotlight-mahjong').tap();
  await a.locator('.top .game-home').tap();
  await a.waitForURL(base);
  await a.goto(url);
  await a.waitForSelector('#board');
  const point=await a.evaluate(()=>{
    const board=document.querySelector('#board').getBoundingClientRect();
    const [x,y]=window.gameScreenPoint(169,225);
    return [board.left+x,board.top+y];
  });
  await a.touchscreen.tap(...point);
  const game=()=>a.evaluate(()=>JSON.parse(render_game_to_text()).game);
  assert.equal((await game()).started,true);
  await a.locator('.details-jump').tap();
  await a.waitForFunction(()=>scrollY>=innerHeight-1);
  const seconds=(await game()).seconds;
  await a.evaluate(()=>advanceTime(8000));
  assert.equal((await game()).seconds,seconds);
  await a.locator('.detail-nav a[href="#comments"]').tap();
  await a.waitForSelector('#comments [data-comments-mode="public"]');
  await a.getByLabel('Display name').fill('Local test');
  const body='free pairs and another move';
  await a.locator('#comment-text').pressSequentially(body);
  assert.equal(await a.locator('#comment-text').inputValue(),body);
  assert.equal(await a.evaluate(()=>Boolean(document.fullscreenElement)),false);
  await a.getByRole('button',{name:'Post comment'}).tap();
  await a.getByText('Comment posted.').waitFor();
  const others=await openComments(b);
  assert.equal(await others.count(),1);
  assert.equal(await others.locator('.comment-body p').innerText(),body);
  assert.equal(await others.locator('button').count(),0);
  assert.equal(await (await openComments(b,base+'jelly-orchard.html')).count(),0);
  await a.locator('.detail-nav .back-to-game').tap();
  await a.waitForFunction(()=>scrollY===0);
  await a.bringToFront();
  await a.waitForFunction(s=>JSON.parse(window.render_game_to_text()).game.seconds<s,seconds);
  assert.ok((await game()).seconds<seconds);
  const mine=await openComments(a);
  assert.equal(await mine.count(),1);
  await mine.getByRole('button',{name:'Delete',exact:true}).tap();
  await mine.getByRole('button',{name:'Delete comment'}).tap();
  await a.getByText('Comment deleted.').waitFor();
  assert.equal(await (await openComments(b)).count(),0);
  await b.route('**/api/v1/comments?*',route=>route.fulfill({status:404,body:'Not found'}));
  await b.reload();
  await b.waitForSelector('#comments [data-comments-mode="browser"]');
  await b.getByLabel('Display name').fill('Private note');
  await b.locator('#comment-text').fill('Only saved here.');
  await b.getByRole('button',{name:'Save comment'}).click();
  await b.reload();
  await b.getByText('Only saved here.',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('Home and detail links, pause while reading, resume, typing, two-session comments, isolation, deletion and static mode passed.');
}finally{
  if(server.exitCode===null)server.kill();
  await browser.close();
  await rm(dir,{recursive:true,force:true});
}
