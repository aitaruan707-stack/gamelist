// Optional asset build. Run with Node, Playwright Chromium, ffmpeg and cwebp.
// The only resource served to this isolated browser is the game's own module.
import {spawnSync} from 'node:child_process';
import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const game=fileURLToPath(new URL('../games/jelly.mjs', import.meta.url));
const assets=fileURLToPath(new URL('../assets/guides/', import.meta.url));
const browser=await chromium.launch({args:['--disable-gpu']});
const frames=await mkdtemp(join(tmpdir(),'orchard-cuts-'));
const run=(tool,...args)=>{
  const job=spawnSync(tool,args,{stdio:'inherit'});
  if(job.error)throw job.error;
  if(job.status!==0)throw Error(tool+' failed');
};
try {
  const page=await browser.newPage({viewport:{width:1080,height:720},reducedMotion:'no-preference'});
  await page.route('**/*',route=>route.request().url().endsWith('/jelly.mjs')
    ? route.fulfill({path:game,contentType:'text/javascript'})
    : route.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas width="1080" height="720"></canvas>'}));
  await page.goto('http://localhost/');
  const swipes=await page.evaluate(async()=>{
    const {createGame}=await import('/jelly.mjs');
    const noop=()=>{};
    const game=createGame({level:3,zh:false,hud:noop,toast:noop,sound:noop,win:noop,lose:noop});
    game.resize(576,528);
    const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
    const [cx,cy]=game.screenPoint(240,271);
    // Frame the playable portion of the board, leaving the HUD outside the crop.
    ctx.translate(canvas.width/2,canvas.height/2);
    ctx.scale(2,2);
    ctx.translate(-cx,-cy);
    const matrix=ctx.getTransform();
    for (const type of ['down','move','up']) {
      canvas.addEventListener('pointer'+type,event=>{
        const p=matrix.inverse().transformPoint(new DOMPoint(event.offsetX,event.offsetY));
        game.pointer(type,p.x,p.y);
      });
    }
    window.frame=()=>{
      game.update(1/60);
      game.update(1/60);
      game.draw(ctx);
      return canvas.toDataURL().split(',')[1];
    };
    window.result=()=>game.state();
    return [[65,271,415,271],[240,117,240,425]].map(line=>{
      const at=i=>matrix.transformPoint(new DOMPoint(...game.screenPoint(line[i],line[i+1])));
      const a=at(0),b=at(2);
      return [a.x,a.y,b.x,b.y];
    });
  });
  // Pause briefly on each valid preview so the player can see where to release.
  for(let frame=0;frame<165;frame++){
    const second=frame>=77, step=frame-(second?77:17);
    const [x,y,u,v]=swipes[Number(second)];
    if(step===0){
      await page.mouse.move(x,y);
      await page.mouse.down();
    }else if(step>0 && step<=28){
      const t=(1-Math.cos(Math.PI*step/28))/2;
      await page.mouse.move(x+(u-x)*t,y+(v-y)*t);
    }else if(step===41){
      assert.equal(await page.evaluate(()=>window.result().preview?.pieces),second?4:2);
      await page.mouse.up();
    }
    const data=await page.evaluate(()=>window.frame());
    await writeFile(join(frames,frame+'.png'),Buffer.from(data,'base64'));
  }
  const {status,cuts,pieces}=await page.evaluate(()=>window.result());
  assert.deepEqual([status,cuts,pieces.length],['won',2,4]);
  await mkdir(assets,{recursive:true});
  run('ffmpeg','-y','-loglevel','error','-framerate','30','-i',join(frames,'%d.png'),
    '-c:v','libx264','-crf','19','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',
    '-an',join(assets,'jelly-orchard.mp4'));
  run('cwebp','-quiet','-q','91',join(frames,'112.png'),'-o',join(assets,'jelly-orchard.webp'));
} finally {
  await browser.close();
  await rm(frames,{recursive:true,force:true});
}
