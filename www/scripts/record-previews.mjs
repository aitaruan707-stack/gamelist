/**
 * Run from the project root, with the regular site served on port 8125:
 * node scripts/record-previews.mjs [puffin|velvet|moto]
 * Real browser controls, fixed game clock. No state injection. Re-encode
 * cached frames with --encode, or keep the originals with --capture.
 */
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8125/';
import {mkdir,writeFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import assert from 'node:assert/strict';
const exec=promisify(execFile),args=process.argv.slice(2);
const games={
 puffin:{slug:'puffin-rush',start:108,end:361,crf:24},
 velvet:{slug:'velvet-eight',start:0,end:256,crf:21},
 moto:{slug:'mesa-moto',start:49,end:289,crf:23},
};
const selected=Object.keys(games).filter(k=>!args.some(t=>t in games)||args.includes(k));
const browser=args.includes('--encode')?null:await chromium.launch();
async function record(name){
 const {slug,start,end,crf}=games[name],dir=join(process.env.GAME_SHOTS||tmpdir(),'arcade-video-'+name);
 await mkdir(dir,{recursive:true});
 if(browser){
 const p=await browser.newPage({viewport:{width:960,height:714},deviceScaleFactor:1.5});
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 await p.addInitScript(()=>{
   const frame=window.requestAnimationFrame.bind(window);
   // Suppress only the main realtime scheduler. Draw at 30 fps using the website's fixed-step interface instead.
   window.requestAnimationFrame=cb=>cb.name==='tick'?0:frame(cb);
 });
 await p.goto(new URL(slug+'.html',base).href,{waitUntil:'load'});
 await p.waitForFunction(()=>!!document.querySelector('#board')&&window.render_game_to_text&&JSON.parse(render_game_to_text()).game);
 await p.evaluate(()=>document.fonts.ready);
 for(let i=0;i<4;i++){
  const box=await p.locator('#board').boundingBox(),viewport=p.viewportSize();
  if(Math.round(box.height)===540)break;
  await p.setViewportSize({width:960,height:viewport.height+540-Math.round(box.height)});
  await p.waitForTimeout(125);
 }
 await p.waitForLoadState('networkidle');
 const size=await p.evaluate(()=>[document.querySelector('#board').width,document.querySelector('#board').height]);
 console.log(name,size);assert.equal(size[0],1440);assert.ok(Math.abs(size[1]-810)<=1);
 const tap=async pos=>p.mouse.click(...await p.evaluate(([a,b])=>{
   const c=document.getElementById('board').getBoundingClientRect(),q=gameScreenPoint(a,b);
   return [q[0]+c.left,q[1]+c.top];
 },pos));
 let state=await p.evaluate(()=>JSON.parse(render_game_to_text()).game);
 const log=[];
 for(let f=0;f<end;f++){
   if(name==='puffin'){
     const near=state.upcoming[0],next=state.upcoming[1];
     const aim=async gate=>{
       const score=l=>l.value==='×2'?100:l.value;
       const {ring}=gate.lanes.reduce((a,b)=>score(a)>score(b)?a:b);
       await tap([ring.x,ring.y]);
     };
     if(!f)await aim(near);
     if(next&&state.queued<0&&near.inSeconds<.88)await aim(next);
   }
   if(name==='velvet'){
     if(f===13)await tap(state.shoot);
     if(f===137)await tap(state.targets.find(b=>b[0]===11).slice(1));
     if(f===145)await tap(state.pockets[5]);
     if(f===152)await tap([30+.635*414,538]);
     if(f===165)await tap(state.shoot);
   }
   if(name==='moto'){
     if(!f)await p.keyboard.down('w');
     if(f===133)await p.keyboard.down('d');
     if(f===155)await p.keyboard.up('d');
     if(f===178)await p.keyboard.press('b');
   }
   const [game,data]=await p.evaluate(capture=>{
     advanceTime(1000/30);
     const state=JSON.parse(render_game_to_text());
     return [state.game,capture?document.querySelector('#board').toDataURL('image/jpeg',.977).split(',')[1]:null];
   },f>=start);
   state=game;
   if(data)await writeFile(dir+'/'+String(f-start).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'));
   log.push({frame:f-start,x:game.x,flock:game.flock,pass:game.index,change:game.lastChange,shot:game.shots,history:game.history,falling:game.falling?.map(g=>g.id),flips:game.flips,air:game.air,landings:game.landings,boost:game.boost,crashes:game.crashes});
 }
 await p.close();
 console.log(name,log.at(-1),errors);
 await writeFile(dir+'/events.json',JSON.stringify(log,null,2));
 assert.deepEqual(errors,[]);
 if(name==='moto'){assert.equal(state.flips,1);assert.equal(state.crashes,0);assert.ok(state.landings>=3);}
 if(name==='puffin'){assert.equal(state.flock,28);assert.equal(state.perfect,5);}
 if(name==='velvet'){assert.equal(state.history.length,2);assert.deepEqual(state.fouls,[0,0]);}
 }
 if(args.includes('--capture'))return;
 await mkdir('assets/previews',{recursive:true});
 const dst='assets/previews/'+name+'.mp4';
 await exec('ffmpeg',['-loglevel','error','-y','-framerate','30','-i',dir+'/%04d.jpg','-frames:v',String(end-start),'-vf','scale=960:540:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos,format=yuv420p,setsar=1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vcodec','libx264','-preset','slow','-crf',String(crf),'-threads','3','-g','60','-movflags','+faststart','-an',dst]);
 console.log(dst,(await exec('ffprobe',['-v','error','-show_entries','stream=codec_name,pix_fmt,width,height,duration,nb_frames:format=size','-of','json',dst])).stdout);
}
try{
 const results=await Promise.allSettled(selected.map(record));
 for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1;}
}finally{await browser?.close();}
