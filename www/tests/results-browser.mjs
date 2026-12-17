// Render production summaries with fixed match outcomes so all themes and sizes are checked.
// Actual gameplay / navigation and the ad return path are tested in collection-browser.mjs.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {catalogue,filename} from '../scripts/pages.mjs';
import {loadouts} from '../core/boosters.mjs';
const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8124/';
const out=process.env.GAME_SHOTS;
if(out)await mkdir(out,{recursive:true});
const browser=await pw[process.env.ENGINE||'chromium'].launch();
const examples={
  puffin:{index:6,routeLength:10,flock:34,goal:37},
  jelly:{level:4,cuts:3,goal:6,pieces:[{},{}],evenness:91},
  defense:{wave:4,hp:88,defeats:121,waves:5},
  mahjong:{pairs:54,target:56,bestCombo:10,duration:160,seconds:68},
  prism:{remaining:16,report:['125 tiles · 31 launches']},
  sunbay:{gold:52,report:['97 cars · 71s','Keep the queues moving by opening another lane.']},
  glowcap:{elapsed:31,light:46,report:['29 wisps · 8 fireflies']},
  velvet:{shots:23,report:['You won · Called eight','The bot sank the called eight.']},
  wild:{report:['6 of 10 friends standing','Keep 70% of your team for three stars.']},
  hoard:{report:['133 gems · $725 earned','Sort them all in 26s for three stars.']},
  ping:{report:['You 11–9 June · Best rally 24','Win and allow at most 3 points.']},
  padel:{report:['You 7–5 June · Best rally 14','Win and allow at most 2 points.']},
  slice:{report:['12 sweets · 53 best combo','Finish in 35s for three stars.']},
  stunt:{report:['11 rolls · 26 gems','Beat your rival with at least one roll for three stars.']},
  tide:{report:['5 stars · 62 HP at port','Return to port with at least 70 HP for three stars.']},
  stamp:{report:['First light · 2 colors','Match in one try without boosters']},
  fishing:{report:['$675 sold · 10 casts','Earn $630 in 8 casts or fewer for three stars.']},
  shuttle:{report:['You 8–6 June · Best rally 19','Win and allow at most 2 points.']},
  idol:{report:['3/3 style · 17/23 hits','Best combo 12 · 14 perfect']},
  moto:{report:['32.1s · 12 flips · 2 falls','Finish in 28s without a fall for three stars.']}
};
try{
  assert.equal(catalogue.length,20);
  assert.deepEqual(Object.keys(examples).sort(),catalogue.map(g=>g.id).sort());
  const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  for(const g of catalogue){
    const {id}=g;
    console.log('Checking '+id+' results');
    await p.goto(new URL(filename(g),base).href);
    await p.waitForSelector('#board');
    for(const won of [true,false]){
      await p.evaluate(async({won,id,state})=>{
        const {summary,lossSummary,actions}=await import('./core/round.mjs');
        const el=document.querySelector('#modal');
        const itemIds=Array.from(document.querySelectorAll('.boosters [data-item]'),s=>s.dataset.item);
        const {video}=await (await fetch('./api/v1/config.json')).json();
        const args={id,state,tr:a=>a,progress:{1:3,2:1,3:3,4:2},level:4,score:2330,best:id==='puffin'?2330:3580,amount:26,stars:2,reason:state.report?.[1]};
        el.className=won?'win':'lose';
        el.innerHTML=(won?summary(args):lossSummary(args))+actions({won,video,itemIds});
        el.parentElement.hidden=false;
        await document.fonts.ready;
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      },{won,id,state:examples[id]});
      assert.deepEqual(await p.locator('#modal .boost-bundle svg use').evaluateAll(els=>els.map(el=>el.getAttribute('href'))),
        loadouts[id].map(([key])=>'#tool-'+key));
      assert.equal(await p.locator('#modal .continue').getAttribute('data-act'),won?'next':'restart');
      assert.equal(await p.locator('#modal .stars span:not(.dim)').count(),won?2:0);
      for(const [width,height] of [[390,844],[320,568],[568,320],[844,390],[375,667],[1024,700]]){
        await p.setViewportSize({width,height});
        const label=id+'-'+(won?'win':'loss')+'-'+width;
        const result=await p.evaluate(()=>{
          const panel=document.querySelector('#modal');
          const rect=s=>panel.querySelector(s).getBoundingClientRect();
          const btn=rect('.continue'),t=rect('h2');
          return {text:panel.innerText,all:[...panel.querySelectorAll('button,a')].every(b=>{
            const r=b.getBoundingClientRect(),node=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
            return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&b.contains(node);
          }),visible:t.top>=0&&btn.height>=40,wrap:t.height>parseFloat(getComputedStyle(panel.querySelector('h2')).lineHeight)*1.4};
        });
        if(out&&width===390)await p.screenshot({path:out+'/'+label+'.png'});
        assert.doesNotMatch(result.text,/undefined|NaN/);
        assert.ok(result.visible&&result.all&&!result.wrap,label+' '+JSON.stringify(result));
      }
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Checked 20 themes, win and retry scenes at six sizes.');
}finally{await browser.close();}
