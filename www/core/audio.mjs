// A single context, independent music and effects buses, and small reusable
// noise buffers. All sounds start on the audio clock, not a JS animation timer.
import {tour} from './tour.mjs';
let ctx,master,fx,bgm,noise,enabled=true,music=false,concert=false,quiet=false,step=0;
const title=globalThis.document?.documentElement.dataset.game;
function motif([bpm,a,b,c,d]){
  return {bpm,lead:[a+12,0,b+12,c+12,d+12,0,c+12,a+12,b+12,0,c+12,a+12,d+12,c+12,0,b+12],bass:[a-12,c-12,b-12,d-12]};
}
const scores={
  ...Object.fromEntries(Object.entries(tour).map(([id,t])=>[id,motif(t.theme)])),
  prism:{bpm:110,lead:[72,76,79,84,0,83,79,76,74,77,81,86,0,84,81,77],bass:[48,45,50,43]},
  velvet:{bpm:84,lead:[0,65,68,72,0,75,0,72,70,0,68,65,0,60,0,63],bass:[41,44,46,48]},
  puffin:{bpm:126,lead:[76,0,83,81,79,78,76,0,79,0,86,83,81,0,78,74],bass:[52,48,43,50]},
  glowcap:{bpm:72,lead:[69,0,0,76,0,81,79,0,0,74,77,0,72,0,71,0],bass:[45,40,41,43]},
  sunbay:{bpm:102,lead:[67,71,74,0,76,0,74,71,69,0,72,76,78,0,74,0],bass:[43,40,45,50]},
  jelly:{bpm:108,lead:[72,76,79,81,0,79,76,0,74,77,81,84,83,79,0,0,72,76,79,84,0,81,79,76,74,0,71,74,72,0,0,0],bass:[48,45,50,43,48,45,43,48]},
  mahjong:{bpm:76,lead:[76,0,79,81,0,79,0,74,72,0,0,74,76,0,0,0,79,0,81,84,0,81,79,76,74,0,72,0,67,0,0,0],bass:[48,45,53,48,45,48,43,48]},
  defense:{bpm:115,lead:[69,0,76,72,0,74,76,0,67,0,74,71,74,76,67,0,65,69,72,76,0,77,76,72,71,0,74,71,69,0,0,0],bass:[45,45,43,43,41,41,40,45]}
};
const hz=note=>440*2**((note-69)/12);
const tunes={
  tap:[523,784],coin:[1046,1568],power:[523,659,784,988,1318],oops:[349,294],
  hit:[220,165],build:[330,493,659],blast:[145,92,74],upgrade:[392,494,587,784,1175],
  win:[523,659,784,1046,988,1175,1568],lose:[440,392,349,294],
  gift:[392,523,659,784,1046,1319,1568,2093],twinkle:[1319,1568,2093]
};
function musicLoop(){
  const sheet=scores[title],period=30/sheet.bpm;
  let next=0;
  setInterval(()=>{
    if(!music||concert||quiet||ctx.state!=='running'){next=0;return;}
    const now=ctx.currentTime;
    if(next<now)next=now+.02;
    while(next<now+.12){
      const i=step++%sheet.lead.length,delay=next-now,note=sheet.lead[i];
      if(note){
        tone(hz(note),.086,delay,.83,'sine',bgm);
        tone(hz(note)*2.006,.022,delay,.32,'sine',bgm);
      }
      if(i%4===0){
        const f=hz(sheet.bass[i/4]);
        tone(f,.098,delay,period*5,'triangle',bgm);
        tone(f*1.5,.042,delay+period*1.5,period*3,'sine',bgm);
      }
      next+=period;
    }
  },65);
}
export function unlock(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  if(!ctx){
    ctx=new Audio({latencyHint:'interactive'});
    master=ctx.createGain();fx=ctx.createGain();bgm=ctx.createGain();
    master.gain.value=.52;fx.connect(master);bgm.connect(master);
    // Keep rapid cascades and overlapping impact sounds below clipping.
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-9;limiter.ratio.value=6;limiter.attack.value=.003;limiter.release.value=.13;
    master.connect(limiter);limiter.connect(ctx.destination);
    noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.32),ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    settings(enabled,music,quiet,concert);
    musicLoop();
  }
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
}
export function settings(s,m,q=false,show=false){
  enabled=s;music=m;quiet=q;concert=show;
  if(!ctx)return;
  fx.gain.setTargetAtTime(+s,ctx.currentTime,.012);
  bgm.gain.setTargetAtTime(+m,ctx.currentTime,.05);
  master.gain.setTargetAtTime(q?0:.52,ctx.currentTime,.025);
}
function envelope(src,v,at,duration,bus,attack){
  const amp=ctx.createGain();
  amp.gain.setValueAtTime(.0001,at);
  amp.gain.exponentialRampToValueAtTime(v,at+attack);
  amp.gain.exponentialRampToValueAtTime(.0001,at+duration);
  src.connect(amp);amp.connect(bus);
}
function tone(f,v,delay,duration,wave='sine',bus=fx,pitch=1){
  const osc=ctx.createOscillator(),at=ctx.currentTime+delay;
  osc.type=wave;osc.frequency.setValueAtTime(f,at);
  osc.frequency.exponentialRampToValueAtTime(f*pitch,at+duration);
  envelope(osc,v,at,duration,bus,bus===bgm?.016:.004);
  osc.start(at);osc.stop(at+duration+.01);
}
function rustle(start,end,v,duration,attack=.003){
  const n=ctx.createBufferSource(),band=ctx.createBiquadFilter(),at=ctx.currentTime;
  n.buffer=noise;band.type='bandpass';band.Q.value=.85;
  band.frequency.setValueAtTime(start,at);
  band.frequency.exponentialRampToValueAtTime(end,at+duration);
  n.connect(band);envelope(band,v,at,duration,fx,attack);
  n.start(at);n.stop(at+duration);
}
function clack(f,delay){
  tone(f,.19,delay,.086,'triangle',fx,.9);
  tone(f*2.27,.081,delay,.077);
  tone(f*3.32,.045,delay,.058);
}
// Mix short resonances and filtered noise grains into one reusable buffer.
function foley(length){
  const sr=ctx.sampleRate;
  const clip=ctx.createBuffer(1,Math.ceil(sr*length),sr),data=clip.getChannelData(0);
  // A struck mode falls into tune as the material stops deforming.
  function mode(start,freq,volume,decay,bend=0){
    const from=Math.round(start*sr),end=Math.min(data.length,from+Math.ceil(7*decay*sr));
    const damp=Math.exp(-1/(sr*decay)),settle=Math.exp(-1/(sr*.012));
    let phase=0;
    for(let i=from;i<end;i++){
      phase+=2*Math.PI*(freq+bend)/sr;
      data[i]+=volume*Math.sin(phase)*Math.min(1,(i-from)/(sr*.0009));
      volume*=damp;bend*=settle;
    }
  }
  // Subtract two low-pass responses to confine each grain to its own band.
  function grain(start,len,level,lo,hi,rise=.14){
    const from=Math.round(start*sr),n=Math.round(len*sr);
    const slow=1-Math.exp(-2*Math.PI*lo/sr),fast=1-Math.exp(-2*Math.PI*hi/sr);
    let a=0,b=0;
    for(let i=0;i<n&&i+from<data.length;i++){
      const white=Math.random()*2-1,t=i/n;
      a+=(white-a)*slow;b+=(white-b)*fast;
      const env=rise===0?Math.min(1,5*t,3-3*t):t<rise?t/rise:(1-t)/(1-rise);
      data[i+from]+=(b-a)*level*env*env;
    }
  }
  function finish(){
    for(let i=1;i<=sr*.004;i++)data[data.length-i]*=(i-1)/(sr*.004);
    return clip;
  }
  return {mode,grain,finish};
}
// Petal Press. Render each material once on first use so dragging tape
// only starts a short buffer, independent of the pointer event rate.
const stampClips=new Map();
const stampGaps={stampLift:.055,stampSnap:.095,ink:.045,stampRelease:.055,
  stampReturn:.06,tapePull:.055,peel:.13,stampChime:.32,stampReset:.18};
function stampClip(name){
  const {mode,grain,finish}=foley({stampLift:.103,stampSnap:.071,ink:.197,stampRelease:.122,
    stampReturn:.158,tapePull:.113,peel:.254,stampReset:.297}[name]);
  function wood(at,f,v){
    mode(at,f,v,.017,18);
    mode(at,f*2.32,v*.55,.009);
    mode(at,f*4.17,v*.27,.006);
    grain(at,.018,v*.95,920,5300,.04);
  }
  switch(name){
    case 'stampLift':
      wood(0,493,.116);
      mode(.001,248,.069,.02,27);
      grain(.004,.091,.136,620,3500,.29);
      mode(.018,728,.051,.014,-176);
      break;
    case 'stampSnap':
      wood(0,935,.088);
      mode(.009,1388,.064,.011);
      break;
    case 'ink':
      // A soft leading edge, then the wooden block bears down on the pad.
      grain(0,.054,.27,470,3900,.055);
      mode(0,112,.295,.036,83);
      mode(.001,223,.126,.024,97);
      wood(.006,395,.147);
      grain(.009,.084,.218,120,1510,.18);
      mode(.024,87,.073,.031,38);
      break;
    case 'stampRelease':
      grain(0,.085,.145,420,3700,.32);
      for(let i=0;i<7;i++)grain(.004+i*.005,.009,.175,1350,5600);
      mode(.027,578,.115,.014,-287);
      mode(.029,977,.041,.009,-198);
      break;
    case 'stampReturn':
      wood(0,311,.18);
      mode(.003,182,.112,.028,24);
      grain(.007,.061,.153,335,2400,.24);
      wood(.039,466,.072);
      break;
    case 'tapePull':
    case 'peel':{
      const end=name==='peel',span=end?.192:.087;
      // Overlap sliding strokes softly while keeping single steps distinct.
      grain(0,span+.023,end?.207:.083,690,3350,end?.35:0);
      // Small irregular breaks in the glue speed up as the tape lifts.
      for(let t=0;t<span;t+=(.006+Math.random()*.013)*(1-.52*t/span)){
        const p=t/span;
        grain(t,.009+.012*Math.random(),(end?.21:.097)*(.65+p*.55),1300,3500+2700*p);
      }
      if(end){
        grain(span,.044,.225,740,5600,.055);
        mode(span,642,.091,.011,-248);
      }
      break;
    }
    case 'stampReset':
      grain(0,.17,.19,480,3100,.31);
      grain(.069,.154,.144,1350,5200,.42);
      grain(.162,.13,.236,240,1850,.26);
      mode(.196,206,.073,.018,68);
      break;
  }
  return finish();
}
function printSound(name,index){
  if(name==='stampChime'){
    // Leave the low register clear for the final stamp.
    [72,76,79,84].forEach((n,i)=>{
      const f=hz(n),at=i*.043;
      tone(f,.091-i*.008,at,.42);
      tone(f*2.008,.019,at,.16);
    });
    return;
  }
  if(!stampClips.has(name))stampClips.set(name,stampClip(name));
  const src=ctx.createBufferSource();
  src.buffer=stampClips.get(name);
  const variation=name==='tapePull'?.16:.024;
  src.playbackRate.value=1+.024*(Math.max(0,Math.min(5,index))-2)+(Math.random()-.5)*variation;
  src.connect(fx);src.start();
}
// Finfolk Bay. Each cue belongs to a physical contact. Nothing here infers
// flight time, starts a continuous reel loop or schedules the next action.
const fishingClips=new Map();
const fishingGaps={castWhip:.14,splash:.12,catch:.065,reel:.15,fishBreach:.13,fishLand:.095};
function fishingClip(name){
  const {mode,grain,finish}=foley({castWhip:.35,splash:.38,catch:.255,reel:.33,
    fishBreach:.49,fishLand:.3}[name]);
  const rand=(min,max)=>min+Math.random()*(max-min);
  // Small bubbles ring higher as their cavities collapse. Scatter them
  // across the spray with an irregular, rapidly thinning tail.
  function spray(at,span,count,v){
    for(let i=0;i<count;i++){
      const p=(i+Math.random())/count,t=at+span*p*p;
      const f=rand(580,2450)*(1+p*.5),a=v*(1-.7*p)*rand(.45,1);
      mode(t,f,a,rand(.004,.013),-f*rand(.15,.57));
      grain(t,.016,a*2.1,1120,6200,.06);
    }
  }
  switch(name){
    case 'castWhip':
      // The rod flexes first. The fast tip crosses the listener, then
      // line running through the guides trails behind the whip.
      mode(0,139,.077,.036,69);
      grain(0,.208,.6,96,1200,.35);
      for(let i=0;i<8;i++){
        const k=Math.sin(i*Math.PI/7);
        grain(.008+i*.016,.092,.11+k*.103,310+k*1030,1640+k*4300,.29);
      }
      mode(.071,317,.072,.021,342);
      grain(.087,.255,.092,1780,6600,.29);
      for(let t=.099;t<.268;t+=.007+.06*(t-.099)){
        grain(t,.018,.071,1820,6180);
        mode(t,1490-2010*t,.019,.006,99);
      }
      break;
    case 'splash':
      // The small hook opens a cavity and the water closes over it.
      grain(0,.108,.293,710,5630,.071);
      mode(.002,371,.16,.021,-189);
      grain(.014,.186,.337,225,2580,.13);
      mode(.033,587,.103,.019,-303);
      spray(.015,.294,19,.069);
      break;
    case 'catch':
      // A muted underwater gulp and the line suddenly pulling taut.
      grain(0,.085,.276,150,2000,.061);
      mode(.002,241,.183,.025,-104);
      mode(.012,526,.083,.02,-244);
      grain(.025,.039,.127,1350,5330,.035);
      mode(.025,rand(778,885),.081,.028,119);
      mode(.025,1745,.038,.016,227);
      grain(.021,.157,.135,365,3250,.2);
      spray(.019,.185,11,.061);
      break;
    case 'reel':
      // One uneven ratchet revolution. The handle loads the gears most
      // on the downstroke. Leave a little silence before the next turn.
      grain(0,.307,.072,425,2630,.44);
      mode(0,278,.026,.023,17);
      for(let i=0;i<8;i++){
        const phase=i*Math.PI/4,t=.036*i+.006*Math.sin(phase);
        const a=(.034+.014*Math.cos(phase))*rand(.76,1);
        grain(t,.021,a*1.9,1160,5480,.068);
        mode(t,rand(1390,1510),a,.0038,102);
        mode(t+.002,663,a*.62,.006);
      }
      break;
    case 'fishBreach':
      // A heavier body displaces water in two waves before drops fall back.
      grain(0,.227,.461,117,1500,.18);
      mode(.007,163,.134,.035,-74);
      grain(.014,.206,.343,769,4580,.19);
      grain(.075,.263,.293,320,3220,.23);
      mode(.078,348,.077,.026,-158);
      grain(.167,.272,.181,675,5280,.21);
      mode(.184,675,.062,.023,-273);
      spray(.026,.401,39,.077);
      break;
    case 'fishLand':
      // Wet slap, hollow planks and one lighter tail strike.
      grain(0,.073,.256,625,5350,.05);
      mode(.001,118,.224,.038,67);
      mode(.003,244,.102,.024,35);
      mode(.004,416,.065,.021,12);
      grain(.009,.119,.301,125,1760,.13);
      spray(.006,.152,8,.045);
      grain(.117,.095,.159,341,3460,.067);
      mode(.119,177,.101,.022,54);
      break;
  }
  return finish();
}
function fishingSound(name,value){
  const strength=Math.max(0,Math.min(1,value));
  // Repeated bites and turns have two independent sets of micro-impacts.
  const key=(name==='catch'||name==='reel')&&Math.random()<.5?name+'2':name;
  if(!fishingClips.has(key))fishingClips.set(key,fishingClip(name));
  const src=ctx.createBufferSource(),amp=ctx.createGain();
  src.buffer=fishingClips.get(key);
  // Stretch the clicks to fit a 250–600 ms handle turn. A heavier fish
  // sounds fuller and lower, while a longer cast makes a faster whip.
  const speed=name==='reel'?.35/(.6-.35*strength):
    name==='castWhip'?.89+.23*strength:1.12-.23*strength;
  src.playbackRate.value=speed*(.97+.06*Math.random());
  amp.gain.value=.62+.38*strength;
  src.connect(amp);amp.connect(fx);src.start();
}
// Feather Flight. The same string bed gets a different impulse from a sliced
// drop, a firm clear and the much shorter, louder contact of a jump smash.
const courtGaps={shuttleServe:.08,shuttleHit:.05,shuttleDrop:.05,smash:.065,
  shoeStep:.074,shoeLand:.12,corkDown:.12};
const courtClips=new Map();
function courtRoom(dry){
  // Only the dry signal feeds these early floor and wall reflections. Each
  // side of the court has a slightly different delay and a softer top end.
  const sr=dry.sampleRate,src=dry.getChannelData(0);
  const out=ctx.createBuffer(2,src.length+Math.ceil(.062*sr),sr);
  for(let ch=0;ch<2;ch++){
    const dst=out.getChannelData(ch);
    dst.set(src);
    for(const [time,gain,hz] of [[.008,.115,6300],[ch?.019:.017,ch?.059:.085,4200],
      [ch?.031:.033,ch?.063:.042,3400],[ch?.054:.053,.034,2800]]){
      const offset=Math.round(time*sr),a=1-Math.exp(-2*Math.PI*hz/sr);
      let low=0;
      for(let i=0;i<src.length;i++){
        low+=(src[i]-low)*a;
        dst[i+offset]+=gain*low;
      }
    }
  }
  return out;
}
function courtClip(name,variant){
  const {mode,grain,finish}=foley(name==='smash'?.197:.165);
  const tune=variant?1.018:.986;
  if(name==='shoeStep'||name==='shoeLand'){
    const land=name==='shoeLand',weight=land?1:.56;
    // Rubber sole catching the floor, followed by the heel taking the load.
    grain(0,.052,.4*weight,174,2830,.12);
    grain(.004,.076,.152*weight,1050,5700,.27);
    mode(.002,127*tune,.099*weight,.019,33);
    mode(.001,261,.054*weight,.011,53);
    if(land){
      grain(.022,.084,.35,105,1520,.055);
      mode(.024,86,.125,.029,26);
      mode(.027,187,.073,.018,19);
    }
    const dry=finish();
    if(variant||land){
      // Rubber starts and stops sliding as the foot rolls onto its edge.
      const data=dry.getChannelData(0),sr=dry.sampleRate;
      const start=Math.round(sr*(land?.022:.011)),n=Math.round(sr*(land?.062:.044));
      let phase=0;
      for(let i=0;i<n;i++){
        const u=i/n,load=Math.sin(Math.PI*u),slip=.71+.29*Math.sin(14*u+Math.sin(31*u));
        const freq=(land?883:1061)*tune+302*load+68*Math.sin(13*u)+41*(Math.random()-.5);
        phase+=2*Math.PI*freq/sr;
        data[start+i]+=.075*weight*load*slip*(Math.sin(phase)+.31*Math.sin(2*phase+.8));
      }
    }
    return courtRoom(dry);
  }else if(name==='corkDown'){
    // Soft cork bounces once while the skirt brushes the floor.
    for(const [at,gain] of [[0,1],[variant?.061:.049,.32]]){
      grain(at,.025,.28*gain,690,4200,.035);
      mode(at,462*tune,.118*gain,.009,97);
      mode(at+.001,199,.11*gain,.012,51);
      mode(at,1582*tune,.058*gain,.005,61);
    }
    grain(.014,.104,.105,1410,6600,.38);
  }else{
    // Impact level, string resonance, decay, cork compression and air noise.
    const [level,pitch,ring,body,air]={
      shuttleServe:[.61,1195,.009,.48,.06],
      shuttleHit:[.87,1110,.013,.86,.175],
      shuttleDrop:[.45,1030,.006,.35,.091],
      smash:[1.08,1285,.014,1,.34]
    }[name];
    const hard=name==='smash',slice=name==='shuttleDrop';
    grain(0,hard?.009:.012,(slice?.43:.66)*level,1420,10400,.025);
    grain(.0015,.023,.46*level,490,6040,.045);
    mode(0,283*tune,.21*body,.013,132);
    mode(.0006,548*tune,.128*body,.009,181);
    // Slightly detuned cross strings with increasingly short upper partials.
    for(const [ratio,gain,decay] of [[1,.137,1],[1.073,.092,.89],[1.64,.088,.64],
      [2.21,.078,.49],[2.94,.062,.36],[3.86,.05,.27]]){
      mode(.00024*ratio,pitch*tune*ratio,level*gain,ring*decay,ratio*(hard?119:62));
    }
    grain(.003,.102,air,180,1690,.11);
    grain(.006,hard?.157:.103,air*.65,960,5600,.09);
    if(hard){
      grain(.002,.008,.49,2900,11900,.06);
      mode(.003,760,.16,.008,222);
    }
    if(slice)for(let i=0;i<5;i++){
      grain(.002+i*.007,.018,.165-i*.015,2340-i*320,8200-i*820,.24);
    }
  }
  return courtRoom(finish());
}
function courtSound(name,value){
  const force=Math.max(0,Math.min(1,value));
  const foot=name==='shoeStep'||name==='shoeLand';
  const variant=Math.random()>.5,key=variant?name+'2':name;
  if(!courtClips.has(key))courtClips.set(key,courtClip(name,variant));
  const src=ctx.createBufferSource(),amp=ctx.createGain();
  src.buffer=courtClips.get(key);
  src.playbackRate.value=(foot?1.08-.17*force:.963+.037*force)*(.978+.044*Math.random());
  amp.gain.value=foot?.21+.79*force:.7+.3*force;
  src.connect(amp);amp.connect(fx);src.start();
}
// A quiet aftertone leaves room for the in-game action (impact, peel, etc.).
export function boosterSound({kind,notes},slot){
  if(!enabled||quiet||!ctx)return;
  const theme=scores[title],root=theme.bass[0]+12+[0,7,12][slot];
  const beat=15/theme.bpm;
  const gap=Math.min(.073,beat*.38);
  const spin=kind==='orbit',fast=kind==='streak';
  for(const [i,note] of notes.entries()){
    const at=.064+i*gap,f=hz(root+note);
    tone(f,.046,at,fast?.092:.17,fast?'triangle':'sine',fx,spin?.86:1);
    if(kind==='bloom'||kind==='focus')tone(f*2.003,.013,at+.017,.19);
  }
}
// Chords, arpeggios and syncopated bass share the same eighth-note grid
// as the playable chart. No wall-clock timer continues through a pause.
const changes=[
  [37,56,61,64,71],[33,57,61,64,68],[40,56,59,64,68],[35,54,59,63,66]
];
const turns=[[0,1,2,3],[1,3,0,2],[2,3,1,0],[0,3,2,1],[1,2,0,3]];
function accompaniment({tick,chapter,period,level}){
  const part=turns[chapter],chord=changes[part[Math.floor(tick/8)%4]],at=tick%8;
  if(at===0||at===3||at===6){
    const bass=hz(chord[0]+(at===6?12:0));
    tone(bass,.155,0,period*1.42,'triangle',bgm);
    tone(bass*.5,.11,0,period*.8,'sine',bgm);
    for(let i=1;i<5;i++){
      tone(hz(chord[i]),.064,i*.008,period*(at?.88:2.6),'sine',bgm);
    }
  }
  const partIndex=[1,3,2,4,3,2,4,2][(at+2*(level%4))%8];
  const f=hz(chord[partIndex]+(at===7||chapter===4?24:12));
  tone(f,at%2?.09:.053,0,period*.78,'sine',bgm);
  tone(f*2.003,.018,.008,period*.36,'sine',bgm);
  if(at===3||at===7)tone(f*1.003,.03,.065,.22,'triangle',bgm);
}
const last={};
export function sound(name,combo=1){
  if(name==='accompany'){
    if(music&&concert&&!quiet&&ctx)accompaniment(combo);
    return;
  }
  const print=title==='stamp'&&stampGaps[name];
  const fishing=title==='fishing'&&fishingGaps[name];
  const court=title==='shuttle'&&courtGaps[name];
  if(!enabled||quiet||!ctx||ctx.currentTime-(last[name]??-1)<(print||fishing||court||(name==='clash'?.018:.04)))return;
  last[name]=ctx.currentTime;
  if(print)return printSound(name,combo);
  if(fishing)return fishingSound(name,combo);
  if(court)return courtSound(name,combo);
  if(name==='pingHit'||name==='pingBounce'){
    const bat=name==='pingHit';
    const f=(bat?533:863)*(1+Math.random()*.055);
    clack(f,0);tone(f*.51,.09,0,bat?.113:.056,'sine',fx,.75);
    rustle(4900,2100,.095,.025);return;
  }
  if(name==='tennisHit'||name==='tennisServe'||name==='tennisBounce'){
    const bounce=name==='tennisBounce',flat=name==='tennisServe';
    const root=(bounce?142:flat?195:227)*(.96+Math.random()*.08);
    tone(root,bounce?.114:.21,0,bounce?.089:.134,'sine',fx,.61);
    rustle(bounce?1250:4300,420,bounce?.115:.23,bounce?.075:.086);
    if(!bounce){
      tone(root*2.06,.077,.003,.126,'triangle',fx,.88);
      tone(root*3.11,.031,.007,.082,'sine',fx,.93);
      rustle(1950,570,.063,.16);
    }
    return;
  }
  if(name==='padelHit'||name==='padelBounce'||name==='glass'){
    const f=name==='glass'?660:name==='padelHit'?219:158;
    tone(f,.211,0,.134,'triangle',fx,.67);tone(f*1.7,.08,.011,.15,'sine',fx,.76);
    rustle(1900,415,.22,.105);
    if(name==='glass'){tone(1679,.068,.012,.22);tone(3243,.032,.015,.25);}
    return;
  }
  if(name==='shuttleHit'||name==='smash'){
    const force=name==='smash';
    rustle(7800,760,force?.32:.179,force?.21:.115);
    tone(force?371:637,.158,.011,.114,'triangle',fx,.54);
    tone(1215,.067,0,.16,'sine',fx,1.15);return;
  }
  if(name==='point'){
    [523,784,1046].forEach((f,i)=>tone(f,.145,i*.065,.38));
    rustle(460,1800,.11,.31,.13);return;
  }
  if(name==='paw'){
    rustle(980,165,.105,.065);
    tone(210+combo*18,.17,0,.101,'sine',fx,.54);tone(304,.079,.027,.105,'sine',fx,1.9);return;
  }
  if(name==='vacuum'){
    rustle(388,2242,.08,.17,.038);tone(484,.105,0,.116,'sine',fx,2.15);return;
  }
  if(name==='crackle'||name==='shatter'){
    const big=name==='shatter';
    rustle(4700,1230,big?.26:.137,big?.245:.071);
    for(let i=0;i<(big?11:3);i++)tone(943+1640*Math.random(),.08,i*.016,.12+i*.013,'triangle',fx,.86);
    if(big)tone(270,.21,0,.32,'triangle',fx,.31);
    return;
  }
  if(name==='rev'){
    const rpm=Math.min(1.3,Math.max(0,combo));
    const f=(title==='moto'?76:49)+rpm*92;
    tone(f,.107,0,.51,'triangle',fx,1.18);tone(f*2.013,.048,0,.46,'triangle',fx,1.17);
    rustle(172+rpm*374,810,.126,.31,.073);return;
  }
  if(name==='seaFire'){
    const big=combo>1;
    rustle(1640,145,big?.48:.34,.22);
    tone(big?142:172,.35,0,.32,'sine',fx,.32);
    tone(335,.115,.013,.16,'triangle',fx,.25);
    tone(940,.046,.038,.15,'sine',fx,.46);
    if(big)tone(121,.23,.074,.39,'sine',fx,.42);
    return;
  }
  if(name==='seaHit'){
    rustle(3600,270,.32,.23);
    tone(268,.21,0,.19,'triangle',fx,.44);
    tone(723,.065,.024,.11,'sine',fx,.62);
    if(combo>1)tone(112,.28,.039,.51,'sine',fx,.47);
    return;
  }
  if(name==='seaMiss'){
    rustle(660,4100,.16,.23,.014);
    tone(325,.087,.04,.15,'sine',fx,2.4);
    tone(517,.048,.095,.12,'sine',fx,1.6);
    return;
  }
  if(name==='sail'||name==='splash'){
    rustle(570,3400,.159,.31,.07);
    if(name==='splash')for(let i=0;i<7;i++)tone(315+i*66,.08,i*.022,.114,'sine',fx,2.67);
    else tone(193,.044,0,.5,'sine',fx,1.57);
    return;
  }
  if(name==='reel'||name==='catch'){
    if(name==='reel'){for(let i=0;i<4;i++)tone(519+i*55,.064,i*.038,.044,'triangle');}
    else {[740,988,1479].forEach((f,i)=>tone(f,.106,i*.041,.27,'sine',fx,1.1));}
    return;
  }
  if(name==='ink'||name==='peel'){
    const peel=name==='peel';
    rustle(peel?900:2600,peel?5700:420,.17,peel?.28:.09,peel?.1:.01);
    tone(peel?440:177,.187,0,.16,'sine',fx,peel?2:.57);
    if(!peel)clack(490,.069);return;
  }
  if(name==='beat'||name==='note'){
    if(name==='beat'){
      tone(140,.19,0,.207,'sine',fx,.36);rustle(6800,5600,.085,.04);
      if(combo%2)rustle(1900,430,.17,.115);
      tone(hz([49,45,52,47][Math.floor(combo/4)%4]),.106,.032,.32,'triangle');return;
    }
    const f=hz([73,76,80,83,85][combo%5]);tone(f,.164,0,.375);tone(f*2.005,.051,.012,.23);return;
  }

  if(name==='rewind'){
    rustle(3200,400,.15,.31,.07);
    [1175,880,659,440].forEach((f,i)=>tone(f,.118,i*.05,.23,'triangle',fx,.74));
    tone(587,.12,.24,.38);return;
  }
  if(name==='shuffle'){
    rustle(750,2900,.13,.25,.046);
    [835,728,911,763,963,1120].forEach((f,i)=>clack(f,i*.038));
    tone(1320,.08,.28,.3);return;
  }
  if(name==='heal'){
    [392,494,587,784,988].forEach((f,i)=>{
      tone(f,.13,i*.07,.69);tone(2.01*f,.035,i*.07,.55);
    });
    rustle(300,3600,.066,.31,.16);return;
  }
  if(name==='scan'||name==='lock'){
    const lock=name==='lock';
    tone(lock?620:370,.11,0,.15,'sine',fx,lock?.79:3.1);
    if(lock)clack(525,.061);
    tone(lock?988:1175,.12,.11,.24);tone(lock?1482:1568,.074,.16,.33);return;
  }
  if(name==='unlockChest'){
    clack(362,0);clack(513,.085);
    rustle(440,3760,.12,.32,.07);
    [523,784,1046,1319,1568].forEach((f,i)=>tone(f,.12-i*.012,.13+i*.05,.48));
    return;
  }
  if(name==='queue'){
    tone(628,.089,0,.095,'sine',fx,1.16);tone(941,.051,.043,.115);return;
  }
  if(name==='gateClose'){
    rustle(2300,590,.13,.068);
    tone(348,.115,0,.066,'triangle',fx,.83);tone(1810,.047,.018,.058);return;
  }
  if(name==='shieldBlock'){
    rustle(4000,720,.12,.215);
    tone(370,.128,0,.29,'triangle',fx,.74);
    tone(1108,.102,.072,.42);tone(1661,.065,.115,.32);return;
  }
  if(name==='doubleFlock'){
    rustle(480,2800,.13,.32,.08);
    [523,784,1046,1319,1568,2093].forEach((f,i)=>tone(f,.147-i*.013,i*.053,.48,'sine',fx,1.03));
    tone(262,.086,.045,.6,'triangle',fx,2);return;
  }
  if(name==='win'){
    // The three accents land with the medals. Unfilled slots stay quiet.
    const earned=Math.max(1,Math.min(3,combo));
    rustle(320,2500,.1,.38,.11);
    tone(262,.14,0,.36,'triangle',fx,1.5);
    for(let i=0;i<earned;i++){
      const at=.29+i*.15,f=[659,784,1046][i];
      tone(f,.185,at,.47);tone(f*2.007,.072,at+.014,.49);
      tone(f/2,.079,at,.4,'triangle');
    }
    const end=.34+earned*.15;
    [523,784,1319].forEach((f,i)=>tone(f,.08,end+i*.04,.87));
    rustle(1500,340,.1,.25);return;
  }
  if(name==='launch'){
    rustle(550,3600,.11,.18);tone(284,.15,0,.22,'sine',fx,3.6);return;
  }
  if(name==='chip'){
    const f=hz(77+combo);
    tone(f,.086,0,.12,'sine',fx,1.51);tone(f*2,.045,.017,.075);return;
  }
  if(name==='dash'||name==='boost'){
    rustle(185,4200,.28,.25,.052);tone(182,.16,0,.32,'sine',fx,4.8);
    tone(1100,.08,.08,.32,'sine',fx,1.63);return;
  }
  if(name==='gate'){
    tone(112,.091,0,.22,'triangle',fx,2.25);rustle(900,285,.095,.147);
    tone(366,.084,.124,.082,'triangle',fx,.65);return;
  }
  if(name==='chain'&&title==='prism'){
    const n=hz(64+Math.min(12,combo*2));
    for(let i=0;i<4;i++)tone(n*(1+.25*i),.12-i*.02,i*.037,.18,'sine',fx,1.4);
    rustle(2600,650,.08,.14);return;
  }
  if(name==='chain'&&title==='puffin'){
    rustle(400,2100,.12,.24);tone(660,.13,0,.31,'sine',fx,1.53);tone(988,.076,.088,.28,'sine',fx,1.36);return;
  }
  if(name==='tile'||name==='chain'||name==='pair'){
    rustle(2500,950,.19,.049);
    clack(name==='tile'?635:756,0);
    if(name==='tile')return;
    clack(935,.047);
    const f=hz([76,79,81,84,86,88,91,93][Math.min(7,Math.max(0,combo-1))]);
    tone(f,.15,.064,.37);
    if(name==='chain')tone(f*1.5,.059,.095,.31);
    return;
  }
  if(name==='firework'){
    rustle(2400,240,.12,.29);
    tone(146,.105,0,.24,'sine',fx,.38);
    tone(1568,.052,.09,.46);tone(2093,.038,.17,.5);return;
  }
  if(name==='land'){
    const f=[784,988,1175,1568][Math.min(3,Math.max(0,Math.round(combo)-1))];
    tone(f,.17,0,.41);tone(2*f,.06,.033,.22);return;
  }
  if(name==='rail'){
    tone(153+42*combo,.19*combo,0,.109,'sine',fx,.65);rustle(880,230,.14*combo,.055);return;
  }
  if(name==='clash'){
    const f=714+combo*185+Math.random()*65;
    tone(f,.24*combo,0,.082,'triangle',fx,.97);
    tone(2.72*f,.127*combo,0,.045);tone(4.43*f,.077*combo,0,.035);
    rustle(4200,1420,.2*combo,.046);
    if(combo>.85){
      for(let i=1;i<=5;i++)tone(f*(.67+.18*i),.115/i**.5,.011*i,.068,'triangle',fx,.94);
    }
    return;
  }
  if(name==='sink'){
    rustle(1900,230,.2,.15);tone(182,.18,0,.14,'triangle',fx,.45);
    clack(218,.087);clack(155,.152);tone(88,.15,.165,.22);return;
  }
  if(name==='cue'){
    const v=.36+combo*.64;
    tone(310+combo*88,.26*v,0,.094,'triangle',fx,.79);
    tone(164,.14*v,0,.126,'sine',fx,.58);rustle(2980,530,.31*v,.059);
    return;
  }
  if(name==='flap'){rustle(880,3500,.13,.24,.07);tone(530,.08,0,.22,'sine',fx,1.7);return;}
  if(name==='spark'){tone(770,.09,0,.16,'sine',fx,.6);return;}
  if(name==='engine'){tone(86,.11,0,.37,'triangle',fx,2.3);rustle(250,1400,.08,.21);return;}
  if(name==='cut'){
    tone(130,.09,.018,.21,'triangle',fx,.4);
    rustle(4200,470,.30,.21,.035);
    tone(475,.14,.024,.18,'sine',fx,.31);
    for(let i=0;i<3;i++)tone(280+100*i,.17,.07+.045*i,.137,'sine',fx,2.8);
    return;
  }
  if(name==='frost'){
    rustle(1000,6800,.17,.31,.06);
    [1175,1760,2349,2217].forEach((f,i)=>tone(f,.094,i*.045,.52));
    return;
  }
  if(name==='pop'){
    tone(title==='defense'?203:405,.18,0,.12,'sine',fx,2.5);
    tone(661,.098,.053,.1,'sine',fx,1.7);return;
  }
  if(title==='defense'&&name==='upgrade'){tone(98,.20,0,.46,'triangle',fx,2);rustle(460,3500,.11,.37);}
  if(name==='hit')rustle(1650,490,.12,.07);
  if(name==='blast')rustle(980,145,.27,.28);
  const impact=name==='hit'||name==='blast',short=name==='tap'||impact||name==='coin';
  const melody=tunes[name]||tunes.tap;
  melody.forEach((f,i)=>{
    const t=i*(short?.033:melody.length>3?.085:.058),len=short?.14:melody.length>3?.63:.32;
    tone(f,impact?.092:.17,t,len,impact?'triangle':'sine',fx,impact?.4:1);
    if(!short)tone(f*2.003,.032,t,len*.73);
  });
}
