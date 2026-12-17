// Right-facing profiles. The snout is rigid, the backbone bends from the gills back.
import {grad,glow,oval,star,clamp} from './arcade.mjs';

const species=[
  {size:.94,nose:20,h:9.1,ink:'#123a72',back:'#1643a3',skin:'#148de4',shine:'#5be9ff',fin:'#116fc9',rim:'#95ffff'},
  {size:.94,nose:19,h:12.7,ink:'#7b2748',back:'#be2042',skin:'#ff503c',shine:'#ffa963',fin:'#ee353e',rim:'#ffdf8c'},
  {size:1,nose:19,h:13.8,ink:'#442472',back:'#4e249b',skin:'#8842ec',shine:'#e6a5ff',fin:'#7132dd',rim:'#ffc3fa'},
  {size:1.09,nose:26,h:9.3,ink:'#064664',back:'#036575',skin:'#0bb78c',shine:'#a4ff90',fin:'#02948c',rim:'#c6ff7d'},
  {size:1.14,nose:20,h:12,ink:'#983727',back:'#e65217',skin:'#ff9e07',shine:'#fff446',fin:'#ee4518',rim:'#fff3a3'}
];
const kind=f=>f.rare?4:f.row??0;
export function mouthOffset(f,scale=1){
  const p=species[kind(f)];
  return p.nose*p.size*scale;
}

// Static silhouettes are parsed once. Only their attachments and articulation change.
const paths=new Map();
function shape(c,d,fill,stroke,w=1){
  let p=paths.get(d);
  if(!p){p=new Path2D(d);paths.set(d,p);}
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
}
const tails=[
  'M2 -2 Q-4 -10 -13 -12 Q-11 -6 -6 0 Q-10 4 -14 11 Q-5 10 2 2Z',
  'M2 -2 C-6 -11 -13 -11 -13 -3 C-15 10 -11 13 2 2Z',
  'M2 -2 Q-5 -10 -13 -9 Q-10 0 -14 11 Q-7 11 2 2Z',
  'M2 -1 Q-6 -5 -12 -14 Q-12 -5 -6 0 Q-11 5 -12 13 Q-6 5 2 1Z',
  'M2 -2 C-3 -5 -6 -16 -17 -14 Q-12 -10 -13 -6 Q-12 -2 -7 0 Q-15 5 -14 13 Q-4 12 2 2Z'
];
const dorsals=[
  'M-13 -4 Q-7 -9 -11 -15 Q1 -14 7 -5Z',
  'M-15 -4 C-16 -11 -14 -15 -7 -14 C-3 -18 6 -18 10 -9Z',
  'M-12 -4 Q-21 -18 -19 -25 C-14 -20 -6 -23 8 -11 L8 -8Z',
  'M-15 -3 C-10 -10 -15 -16 -17 -21 Q-10 -21 -7 -18 L-7 -20 Q4 -14 9 -5Z',
  'M-15 -4 Q-9 -8 -13 -16 Q-9 -14 -6 -15 L-7 -19 Q-1 -15 1 -17 L1 -19 Q8 -16 12 -8Z'
];
const spines=[
  'M-8 -13 Q-4 -10 -5 -6 M-5 -12 Q-1 -10 -1 -7',
  'M-12 -12 L-10 -7 M-8 -13 L-6 -10 M-4 -15 L-3 -10 M0 -15 L1 -10',
  'M-17 -22 Q-9 -19 -8 -8 M-13 -19 Q-6 -18 -5 -9 M-8 -18 L-2 -11',
  'M-14 -19 Q-9 -13 -9 -6 M-10 -17 Q-6 -12 -6 -5 M-6 -17 Q-2 -12 -2 -6 M-2 -14 L2 -7',
  'M-11 -14 Q-7 -11 -7 -7 M-5 -16 Q-2 -13 -2 -8 M1 -17 Q4 -14 4 -8 M5 -15 L8 -9'
];
function fins(c,p,k,spine,phase,effort){
  const sail=k===2,royal=k===4;
  const flap=Math.sin(phase-.7)*effort;
  const silk=grad(c,sail?-25:-17,sail?46:34,p.rim,p.fin,p.ink,p.fin,p.rim);
  c.save();c.translate(-17,spine.rear);
  c.rotate(.068*(spine.mid-spine.rear)+.34*effort*Math.cos(phase-1.8));
  c.scale(1-.19*Math.abs(flap),1+.065*flap);
  shape(c,tails[k],silk,p.ink,1.1);
  c.clip(paths.get(tails[k]));
  shape(c,'M0 -1 Q-5 -2 -10 -7 M-2 -1 L-8 -3 M-1 1 Q-6 3 -10 7 M-3 1 L-8 3',null,p.rim+'98',.8);
  if(k===1)shape(c,'M-9 -7 Q-12 0 -9 7',null,'#fff3c5',1.8);
  if(royal)shape(c,'M-3 -3 Q-10 -13 -15 -13 M-3 3 Q-9 5 -13 12',null,'#ffbe31',2.2);
  c.restore();

  c.save();c.translate(0,spine.front);c.rotate(-spine.mid*.05);
  c.scale(1+.03*flap,1+.04*flap);
  shape(c,dorsals[k],silk,p.ink,1.1);
  shape(c,spines[k],null,p.rim+'b3',.95);
  if(sail){
    shape(c,'M-13 4 Q-14 15 -18 22 Q-6 20 7 9Z',silk,p.ink,1.1);
    shape(c,'M-15 20 Q-9 14 -9 7 M-9 17 L-6 10',null,p.rim,.9);
    c.beginPath();c.moveTo(5,8);c.bezierCurveTo(0,25,-10,22+flap,-21,25+2*flap);
    c.strokeStyle='#ffe4fa';c.lineWidth=1.1;c.stroke();
  }else{
    shape(c,'M-8 4 Q-8 11 -12 14 Q-4 15 2 8Z',silk,p.ink,1);
  }
  c.restore();
}

function markings(c,p,k,s){
  c.save();c.translate(0,s.front);c.rotate(-s.mid*.052);
  if(k===0){
    shape(c,'M-19 0 Q-8 -10 7 -6 Q1 -5 4 -1 Q-5 -4 -19 1Z',p.back);
    shape(c,'M-16 -1 Q-7 -4 1 -3 Q-6 -1 -16 1Z','#8ffaff');
    shape(c,'M-16 1 Q-6 -1 0 2 Q-11 3 -16 1Z','#122f8b');
  }else if(k===1){
    shape(c,'M-13 -12 Q-17 -1 -12 12 L-8 12 Q-13 0 -8 -12Z M-1 -15 Q-6 -8 -4 -1 Q-5 3 -1 14 L5 14 Q-1 2 3 0 Q0 -7 6 -15Z',
      '#fff7de',p.ink,1.1);
    shape(c,'M-10 -8 Q-16 0 -10 8 M1 -11 Q-3 -6 0 -2',null,'#fff',1.3);
  }else if(k===2){
    shape(c,'M-12 -14 Q-13 -2 -10 14 L-7 14 Q-10 0 -8 -14Z M-3 -16 Q-5 1 1 15 L5 14 Q0 -3 2 -15Z','#481792b0');
    shape(c,'M-9 -11 Q-11 1 -8 9 M1 -14 Q-1 0 4 13',null,'#ffeba2',1.35);
  }else if(k===3){
    shape(c,'M-19 2 Q-7 -8 10 -5 Q-5 -4 -19 2Z','#fff9a1');
    shape(c,'M-18 2 C-7 -4 -3 -6 14 -4 Q1 -4 -1 -1 Q-11 -2 -18 2Z','#006378');
    for(let i=0;i<5;i++)oval(c,2-2.9*i,-2.8+i*.54,.78,.74,'#ccffb4');
  }else{
    shape(c,'M-15 -2 Q-5 -15 3 -9 L-3 -6 Q-5 -3 -15 -2Z','#fff54983');
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const x=-11+i*4+(j%2)*2,y=-3.5+j*3;
      c.beginPath();c.arc(x,y,2.15,.68,2.5);
      c.strokeStyle=j===2?'#a947183f':'#ffe382d9';c.lineWidth=.9;c.stroke();
    }
  }
  c.restore();
}

function body(c,p,k,s,opening){
  const h=p.h,n=p.nose,tall=k===2||k===1;
  c.beginPath();c.moveTo(-18,s.rear-2.1);
  c.bezierCurveTo(-11,s.mid-2.5,-11,s.mid-h,-.8,s.front-h);
  c.bezierCurveTo(6,s.front-h*1.08,12,-h*.91,15,-h*.51);
  c.quadraticCurveTo(17,-h*.19,n,-.65-opening*.4);
  c.bezierCurveTo(n+.74,.36+opening*.58,n-.8,2.6+opening*.86,n-3.8,2.65+opening*.4);
  c.bezierCurveTo(13,h*.85,8,h,1,h+s.front);
  c.bezierCurveTo(-10,h+s.mid,-11,s.mid+2.5,-18,s.rear+2.1);
  c.closePath();
  const skin=grad(c,-h,2*h,p.back,p.skin,p.shine,p.skin,p.skin,p.shine,'#ffffed');
  c.fillStyle=skin;c.fill();
  c.lineWidth=1.15;c.strokeStyle=p.ink;c.stroke();
  c.save();c.clip();
  // Translucent belly, reflective flank and a narrow rim of light across the back.
  c.fillStyle=glow(c,6,-.29*h,h*1.56,p.shine+'98',p.skin+'00',p.ink+'80');
  c.fillRect(-20,-20,48,40);
  markings(c,p,k,s);
  c.beginPath();c.moveTo(-19,s.rear+1);
  c.bezierCurveTo(-8,s.mid+2,-5,h*.42,6,h*.41);
  c.quadraticCurveTo(16,h*.37,n,0);c.lineTo(22,19);c.lineTo(-19,19);c.closePath();
  c.fillStyle=grad(c,h*.3,h*.7,'#fff7cd25','#fffbdda0','#ffffffed');c.fill();
  c.beginPath();c.moveTo(-14,s.mid-h*.46);
  c.bezierCurveTo(-3,s.front-h*1.3,6,-h*.94,13,-h*.67);
  c.strokeStyle='#fff8d8a6';c.lineWidth=.98;c.stroke();
  oval(c,1,s.front-h*.67,5.5,1.3,'#ffffff99',null,0,-.1);
  oval(c,-6,s.mid*.5-h*.53,1.3,.74,'#ffffffae',null,0,-.3);
  if(tall)oval(c,9,-.62*h,1,.8,'#fffedc');
  c.restore();
}

function face(c,p,k,t,bite,effort,opening){
  const eye=k===3?12:10.9,y=-p.h*.228;
  c.save();c.translate(eye,y);c.scale(1,k===3?.93:1);
  oval(c,-.35,.2,4.65,4.82,p.ink+'68');
  oval(c,0,0,4.1,4.2,'#fffbed',p.ink,.85);
  c.translate(.23*bite,.42*bite);
  oval(c,.56,.11,3.22,3.45,k===4?'#276c8f':'#173858');
  oval(c,.86,.26,2.6,2.95,'#110f33');
  oval(c,1.7,1.9,1.18,.6,'#57bbf5',null,0,-.5);
  oval(c,-.35,-1.26,1.18,1.12,'white');
  oval(c,2.13,.25,.53,.53,'white');
  c.restore();
  oval(c,9,3.32,2.4,1.12,'#ff85736e');
  // The jaw opens around the attachment point at (nose,0), never around the eye.
  c.save();c.translate(p.nose,0);
  const jaw=.15+opening*.86;
  if(opening>.08){
    c.beginPath();c.moveTo(-4.55,.65);
    c.quadraticCurveTo(-3,2.4-opening*.93,.1,-opening*.4);
    c.lineTo(0,jaw);
    c.quadraticCurveTo(-3,2.4+opening*.55,-4.55,.65);
    c.fillStyle='#5f1937';c.fill();
    oval(c,-1.89,1.05+opening*.44,1.28*bite,.65*bite,'#ff9381');
  }
  c.beginPath();c.moveTo(-4.55,.65);
  c.quadraticCurveTo(-3,2.4+opening*.55,0,jaw);
  c.strokeStyle=p.ink;c.lineWidth=1.08;c.stroke();c.restore();

  // The cover of the gill and the paddle fin breathe independently of the tail.
  const breath=Math.sin(4.6*t+.9*effort);
  c.save();c.translate(5.3+.35*breath,.35);
  shape(c,'M.1 -3.5 Q-2.7 1 .6 5.8',null,p.ink+'8c',1.1);
  shape(c,'M1 -1.5 Q.2 2 1.6 4',null,'#fff9d277',.82);
  c.translate(-1,1.8);c.rotate(-.22-.21*Math.sin(t*6.2)*effort);
  c.scale(.9+.12*breath,.82+.14*breath);
  shape(c,'M1 1 Q-3 -3 -12 1 Q-10 7 -3 5 Q1 4 1 1Z',p.ink+'60');
  shape(c,'M1 0 Q-3 -5 -12 -1 Q-10 5 -3 4 Q1 3 1 0Z',grad(c,-3,8,p.rim,p.fin,p.ink),p.ink,.9);
  shape(c,'M-1 0 L-9 -1 M-2 1 L-8 2',null,p.rim+'ba',.82);
  c.restore();
}

export function paintFish(c,f,t,scale=1){
  const k=kind(f),p=species[k],size=p.size*scale;
  const side=f.side||Math.sign(f.vx)||Math.sign(Math.cos(f.angle))||1;
  const phase=f.beat??(t*8+(f.phase||0)),effort=clamp(f.effort??.85,0,1.5);
  const breath=t+(f.phase||0),bite=clamp(f.bite||0,0,1);
  const opening=bite*(3.5+.36*Math.cos(breath*14));
  const stroke=effort*(k===2?.84:1);
  const spine={
    front:Math.sin(phase)*.49*stroke,
    mid:Math.sin(phase-.83)*2.08*stroke,
    rear:Math.sin(phase-1.81)*4.75*stroke
  };
  c.save();c.translate(f.x,f.y);
  c.rotate(f.angle??(side<0?Math.PI:0));c.scale(size,size*side);
  c.lineCap='round';c.lineJoin='round';
  if(f.rare){
    const halo=glow(c,0,0,39,'#ffbe41b8','#fff26351','#ffdc5900');
    oval(c,0,0,39,39,halo);
  }
  fins(c,p,k,spine,phase,effort);
  body(c,p,k,spine,opening);
  face(c,p,k,breath,bite,effort,opening);
  if(f.rare){
    star(c,-11,-10+spine.mid,5.1+1.9*Math.sin(5*t), '#fffed2',t);
    star(c,-22,9+spine.rear,2.6+1.6*Math.cos(t*4),'#ffed86',-t);
  }
  c.restore();
}
