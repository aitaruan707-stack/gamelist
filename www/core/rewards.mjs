// No timer grants a reward. A demo must reach a real media end. Google Ad
// Manager must report BOTH video completion and the grant on the same slot.
import {sound} from './audio.mjs';

function demo(el,signal,tr,visible){
  return new Promise(resolve=>{
    const clip=document.createElement('video'),label=document.createElement('small');
    clip.playsInline=true;clip.muted=true;clip.disablePictureInPicture=true;
    clip.setAttribute('aria-label',tr('Gift animation','礼物动画'));
    clip.src=clip.canPlayType('video/mp4; codecs="avc1.42E01E"')?'./assets/gift.mp4':'./assets/gift.webm';
    el.append(clip,label);
    let done=false;
    const finish=status=>{
      if(done)return;
      done=true;
      clearTimeout(timeout);
      document.removeEventListener('visibilitychange',visibility);
      signal.removeEventListener('abort',cancel);
      clip.pause();clip.removeAttribute('src');clip.load();
      resolve(status);
    };
    const cancel=()=>finish('cancel');
    const play=()=>clip.play().catch(()=>{if(!document.hidden)finish('error');});
    const visibility=()=>{if(document.hidden)clip.pause();else if(!done)play();};
    const timeout=setTimeout(()=>finish('error'),120000);
    signal.addEventListener('abort',cancel,{once:true});
    document.addEventListener('visibilitychange',visibility);
    clip.addEventListener('playing',visible,{once:true});
    clip.onseeking=cancel;
    clip.onerror=()=>finish('error');
    clip.onratechange=()=>{if(clip.playbackRate!==1)cancel();};
    clip.onended=()=>finish(clip.played.length===1&&clip.played.start(0)<.1&&clip.played.end(0)>=clip.duration-.15?'complete':'cancel');
    const cues=[[.7,'pop'],[1.5,'pop'],[2.2,'power'],[2.95,'coin'],[3.6,'twinkle'],[4.25,'coin']];
    label.textContent=tr('Demo video','演示视频');
    clip.ontimeupdate=()=>{
      if(done)return;
      const left=Math.ceil(clip.duration-clip.currentTime);
      if(Number.isFinite(left))label.textContent=tr('Demo video · '+left+'s','演示视频 · '+left+' 秒');
      if(cues.length&&clip.currentTime>=cues[0][0])sound(cues.shift()[1]);
    };
    play();
  });
}
let gptEnabled=false;
function rewarded(el,adUnit,signal,tr,visible){
  el.textContent=tr('Loading video…','正在载入视频…');
  return new Promise(resolve=>{
    const g=window.googletag ||= {cmd:[]};
    let slot,svc,settled=false,shown=false,granted=false,watched=false;
    const handlers=new Map();
    let timeout=setTimeout(()=>end('error'),14000);
    const cancel=()=>{if(!shown)end('cancel');};
    function end(result){
      if(settled)return;
      settled=true;
      clearTimeout(timeout);
      signal.removeEventListener('abort',cancel);
      for(const [key,handler] of handlers)svc?.removeEventListener(key,handler);
      if(slot)g.destroySlots([slot]);
      resolve(result);
    }
    signal.addEventListener('abort',cancel,{once:true});
    if(!g.apiReady&&!document.querySelector('#google-rewarded')){
      const script=document.createElement('script');
      script.id='google-rewarded';script.async=true;
      script.src='https://securepubads.g.doubleclick.net/tag/js/gpt.js';
      script.onerror=()=>{script.remove();end('error');};
      document.head.append(script);
    }
    g.cmd.push(()=>{
      if(settled)return;
      try{
        slot=g.defineOutOfPageSlot(adUnit,g.enums.OutOfPageFormat.REWARDED);
        if(!slot)return end('error');
        svc=g.pubads();slot.addService(svc);
        const listen=(key,fn)=>{
          const handle=e=>{if(e.slot===slot&&!settled)fn(e);};
          handlers.set(key,handle);svc.addEventListener(key,handle);
        };
        listen('slotRenderEnded',e=>{if(e.isEmpty)end('error');});
        listen('rewardedSlotReady',e=>{
          if(shown)return;
          shown=true;clearTimeout(timeout);
          timeout=setTimeout(()=>end('error'),180000);
          try {if(e.makeRewardedVisible()===false)end('error');else visible();}catch{end('error');}
        });
        listen('rewardedSlotVideoCompleted',()=>{if(shown)watched=true;});
        listen('rewardedSlotGranted',()=>{if(shown)granted=true;});
        listen('rewardedSlotClosed',()=>end(watched&&granted?'complete':'cancel'));
        if(!gptEnabled){g.enableServices();gptEnabled=true;}
        g.display(slot);
      }catch{end('error');}
    });
  });
}
export function runVideo(el,v,signal,tr,visible=()=>{}){
  if(v.provider==='demo')return demo(el,signal,tr,visible);
  if(v.provider==='gam'&&v.adUnit)return rewarded(el,v.adUnit,signal,tr,visible);
  return Promise.resolve('error');
}

const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const rand=(a,b)=>a+Math.random()*(b-a);
const center=node=>{
  const box=node.getBoundingClientRect();
  return [box.left+box.width/2,box.top+box.height/2];
};
const colors=['#fff282','#ff749f','#5bffcd','#8decff','#fff','#ffae50'];
function showFireworks(layer){
  const c=document.createElement('canvas'),ctx=c.getContext('2d');
  layer.prepend(c);
  let id,w,h,ratio;
  const resize=()=>{
    w=innerWidth;h=innerHeight;ratio=Math.min(2,devicePixelRatio);
    c.width=w*ratio;c.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
  };
  resize();window.addEventListener('resize',resize);
  const count=Math.min(86,Math.round(w*.12)),leaves=Array.from({length:count},(_,i)=>({
    x:rand(0,1),y:rand(-.84,.7),drift:rand(15,80),a:rand(0,6),r:rand(4,11),v:rand(.19,.53),
    color:['#b3ee25','#6fde92','#ffcd48','#ff7696','#f9ed6b'][i%5]
  }));
  const sparks=[],bursts=[[.01,.22,.31],[.19,.76,.22],[.52,.5,.21],[.78,.18,.56],[1,.87,.54],[1.46,.51,.44],[1.93,.24,.27],[2.09,.72,.22],[2.48,.52,.36]];
  function burst(x,y,time){
    const r=Math.min(w,h)*.34,tint=colors[Math.floor(rand(0,colors.length))];
    sound('firework');
    for(let n=0;n<46;n++){
      const a=n*Math.PI*2/46,speed=r*rand(.32,1.13);
      sparks.push({x,y,vx:speed*Math.cos(a),vy:speed*Math.sin(a),time,len:rand(.56,1.07),color:n%4?tint:'#fff'});
    }
  }
  const start=performance.now();
  function animate(now){
    const t=(now-start)/1000;ctx.clearRect(0,0,w,h);
    while(bursts.length&&bursts[0][0]<t){
      const [_,x,y]=bursts.shift();burst(w*x,h*y,t);
    }
    ctx.globalCompositeOperation='lighter';
    for(const s of sparks){
      const u=t-s.time;if(u>s.len)continue;
      const d=1-Math.exp(-2*u),x=s.x+s.vx*d,y=s.y+s.vy*d+110*u*u;
      ctx.globalAlpha=(1-u/s.len)**.75;
      ctx.lineWidth=2.8*(1-u/s.len)+.4;ctx.strokeStyle=s.color;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-s.vx*(1-d)*.14,y-s.vy*(1-d)*.14-u*13);ctx.stroke();
      if(Math.sin(s.vx+t*18)>.3){ctx.fillStyle='white';ctx.fillRect(x-1.4,y-1.4,2.8,2.8);}
    }
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.94;
    for(const leaf of leaves){
      const y=h*(leaf.y+t*leaf.v);if(y>h+20||y< -20)continue;
      ctx.save();ctx.translate(leaf.x*w+leaf.drift*Math.sin(2*t+leaf.a),y);
      ctx.rotate(leaf.a+Math.sin(4*t+leaf.a)*1.6);ctx.scale(.4+.6*Math.sin(t*3+leaf.a),1);
      ctx.fillStyle=leaf.color;const r=leaf.r;
      ctx.beginPath();ctx.moveTo(0,-r);ctx.quadraticCurveTo(1.28*r,-.4*r,0,r);ctx.quadraticCurveTo(-r,.23*r,0,-r);ctx.fill();
      ctx.strokeStyle='#ffffff9a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,r);ctx.lineTo(0,-r*.64);ctx.stroke();ctx.restore();
    }
    id=requestAnimationFrame(animate);
  }
  id=requestAnimationFrame(animate);
  return ()=>{cancelAnimationFrame(id);window.removeEventListener('resize',resize);};
}

export async function celebrate({icon,itemIds,tr,sync,video,stock,coins}){
  const overlay=document.querySelector('#effects'),tiny=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const keys=['coin',...itemIds],amounts=[video.coins,...video.stock];
  const wallet=document.querySelector('.wallet');
  overlay.innerHTML=`<div class="veil"></div><div class="prize"><div class="sun"></div>
    <div class="congrats">${tr('Rewards claimed!','领取成功！')}</div>
    <div class="prizes">${keys.map((k,i)=>'<div>'+icon(k)+'<b>+'+amounts[i]+'</b></div>').join('')}</div></div>`;
  const targets=[wallet.querySelector('.i-coin'),...[0,1,2].map(i=>document.querySelector('#boost-'+i+' span'))];
  const sources=[...overlay.querySelectorAll('.prizes .icon')];
  const balance=wallet.querySelector('#balance');
  const incoming=[];
  const retarget=()=>{for(const {animation,path} of incoming) {
    if(animation.playState!=='finished')animation.effect.setKeyframes?.(path());
  }};
  document.body.classList.add('celebrating');
  sound('gift');
  const stop=tiny?()=>{}:showFireworks(overlay);
  try {
    await sleep(tiny?900:1050);
    if(!tiny){
      const flights=[];
      let landed=0;
      window.addEventListener('resize',retarget);
      for(const [i,key] of keys.entries()){
        // A single booster should look like a single pickup. Coins travel in a stream.
        const num=i===0?Math.min(13,amounts[i]):Math.min(3,amounts[i]);
        for(let n=0;n<num;n++){
          const fly=document.createElement('div');fly.className='fly';fly.innerHTML=icon(key);
          overlay.append(fly);
          // Recompute endpoints on rotation without restarting the flight.
          const bend=i?(i-2)*37+rand(-13,13):rand(18,95),arc=i?rand(62,117):rand(68,142);
          const path=()=>{
            const [x,y]=center(sources[i]),[tx,ty]=center(targets[i]);
            const height=i?Math.min(y*.57,arc):Math.min((y-ty)*.23,arc);
            return Array.from({length:31},(_,j)=>{
              const s=j/30;
              const x1=x+(tx-x)*s+4*s*(1-s)*bend;
              const y1=y+(ty-y)*s-4*s*(1-s)*height;
              const scale=i?1+1.02*Math.sin(Math.PI*s):.8+.56*Math.sin(Math.PI*s);
              const angle=i?(i-2)*18*Math.sin(Math.PI*s):320*s;
              return {transform:`translate3d(${x1}px,${y1}px,0) translate(-50%,-50%) rotate(${angle}deg) scale(${scale})`,opacity:Math.min(1,s*10,(1-s)*12)};
            });
          };
          const motion={duration:i?915:760,delay:(i?i*133+n*84:n*24),fill:'both',easing:'cubic-bezier(.24,.42,.59,.84)'};
          const animation=fly.animate(path(),motion);
          if(n===0||(!i&&n%4===0)){
            // Short comet trails share the exact path and are also retargeted on rotation.
            for(let j=1;j<=5;j++){
              const glint=document.createElement('i');
              glint.className='comet';
              glint.style.width=16-j*2+'px';
              glint.style.background=['#ffe665','#95f9ff','#fdb8ff','#92ffbf'][i];
              overlay.insertBefore(glint,fly);
              incoming.push({animation:glint.animate(path(),{...motion,delay:motion.delay+22*j}),path});
            }
          }
          incoming.push({animation,path});
          flights.push(animation.finished.then(()=>{
            if(!i){
              balance.textContent=(coins-video.coins+Math.round(video.coins*(++landed)/num)).toLocaleString('en');
            }
            if(n===num-1){
              if(i){
                const count=targets[i].querySelector('b');
                count.classList.remove('refill');
                count.textContent=stock[i-1];
              }
              const [x,y]=center(targets[i]);
              const halo=document.createElement('div');
              halo.className='arrival';
              halo.style.left=x+'px';halo.style.top=y+'px';overlay.append(halo);
              const value=document.createElement('b');
              value.setAttribute('aria-hidden','true');
              value.className='landed-count';
              value.textContent='+'+amounts[i];
              value.style.left=Math.max(39,x)+'px';
              value.style.top=(y+(i?-42:49))+'px';
              overlay.append(value);
              targets[i].animate([{scale:1},{scale:1.27,filter:'brightness(1.35)'},{scale:1}],{duration:340});
              sound(i?'land':'coin',i+1);
            }else if(!i&&n%3===0)sound('coin');
          }));
        }
      }
      overlay.querySelector('.prizes').animate([{opacity:1},{opacity:.04}],{duration:470,fill:'forwards'});
      await Promise.all(flights);
    }
    sync();sound('power');
    await sleep(tiny?450:800);
    if(!tiny)await overlay.animate([{opacity:1},{opacity:0}],{duration:310}).finished;
  }finally{
    window.removeEventListener('resize',retarget);
    stop();document.body.classList.remove('celebrating');overlay.replaceChildren();
  }
}
