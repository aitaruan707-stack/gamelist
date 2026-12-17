// Jelly Orchard / 星莓果冻园 — coordinates are in the 480 × 560 playfield. Geometry never
// depends on animation time, so every hint and undo uses the same cut rule.
export const help = {
  en: 'Swipe straight through the jelly to make the exact number of pieces shown. Pause after a swipe to lock its angle, then slide it sideways. Keep the portions equal for a higher score. On star levels, leave one star in each piece. Linked stars count as one. Use the arrow keys to aim and press Space to cut.',
  zh: '直线划过果冻，切出指定块数。划过后按住不动可锁定角度，再横移微调。切得越均匀得分越高。星星关卡每块留一星，糖丝相连的双星算一颗，不能切断。完成的块会自动保护。也可用方向键瞄准，空格切割。'
};
export const items = {en: ['Hint', 'Undo', 'Extra cut'], zh: ['提示', '撤销', '加一刀']};

const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
const CX = 240, CY = 271;
const at = (x, y) => ({x, y});
const offset = (p, u, k) => at(p.x + u.x*k, p.y + u.y*k);
const rotate = (p, r) => at(p.x*cos(r)-p.y*sin(r), p.y*cos(r)+p.x*sin(r));
const dot = (p,u) => p.x*u.x+p.y*u.y;
const along = (t) => at(cos(t),sin(t));
const range = (n, fn) => Array.from({length:n}, (_,i)=>fn(i));
const ring = (n,r,a=0) => range(n, i => offset(at(0,0),along(a+TAU*i/n),r));
const grid = (w,h,d) => range(h,j=>range(w,i=>at((i-(w-1)/2)*d,(j-(h-1)/2)*d))).flat();
const clamp = (x,min,max) => Math.min(max,Math.max(min,x));

function pillow(w,h,r) {
  const a=w/2-r, b=h/2-r;
  return range(4,j=>range(11,i=>{
    const t=(j+i/10)*PI/2;
    return at((j===0 || j===3 ? a : -a)+r*cos(t), (j<2 ? b : -b)+r*sin(t));
  })).flat();
}

function roundPolygon(n,r) {
  let p=ring(n,r,-PI/2);
  for(let i=0;i<3;i++) p=p.flatMap((a,j)=>{
    const b=p[(j+1)%p.length], d=at(b.x-a.x,b.y-a.y);
    return [offset(a,d,0.19), offset(a,d,0.81)];
  });
  return p;
}

// The first six plates teach single, multiple and crossing cuts. Later
// plates constrain aim by requiring a small buffer around every candy.
function plates() {
  const bowl = (cuts, pieces, ...jellies) => ({cuts, pieces, jellies});
  const candy = (cuts, ...jellies) => bowl(cuts, jellies.reduce((n,j)=>n+j.stars.length,0),...jellies);
  const jam = (flavor, poly, stars=[], angle=0, x=0, y=0) => {
    const world = p => {
      const v = rotate(p,angle*PI/180);
      return at(CX+x+v.x,CY+y+v.y);
    };
    return {flavor,poly:poly.map(world),stars:stars.map(s=>s.twin ? {...world(s),twin:world(s.twin)} : world(s))};
  };
  const disk = (r) => ring(52,r);
  const pair = grid(2,1,65);
  const trio = grid(3,1,65);
  // From plate 25 a pair joined by a candy thread counts as one serving.
  const link = (x,y,angle=0) => {
    const u=along(angle*PI/180), center=at(x,y);
    return {...offset(center,u,-16),twin:offset(center,u,16)};
  };
  const woven=(points,angle=0,period=3) => points.map((p,i)=>
    i%period===0 ? link(p.x,p.y,angle+90*(i%2)) : p);
  const center=at(0,0);
  const row=(count,pitch,y) => grid(count,1,pitch).map(p=>at(p.x,y));
  const orbit=(n,r,t=0) => ring(n,r,t*PI/180);
  const blossomRing=(flavors,r,length,thickness,marks,turn=0) =>
    flavors.map((flavor,i)=>{
      const a=360*i/flavors.length+turn;
      const p=rotate(at(0,-r),a*PI/180);
      return jam(flavor,pillow(length,thickness,thickness/2),marks,a,p.x,p.y);
    });
  return [
    bowl(1,2,jam(0,pillow(255,230,63),[],-6)),
    bowl(2,3,jam(1,disk(131))),
    bowl(2,4,jam(2,roundPolygon(6,151),[],15)),
    bowl(1,4,jam(3,disk(75),[],0,-86,-13),jam(4,disk(75),[],0,86,13)),
    bowl(1,5,jam(1,disk(76),[],0,0,-83),jam(0,disk(74),[],0,-86,66),jam(2,disk(74),[],0,86,66)),
    bowl(1,6,...[3,0,4].map((f,i)=>jam(f,pillow(92,i===1?242:166,44),[],0,(i-1)*109,(i-1)*28))),

    candy(1,jam(0,pillow(253,186,65),grid(2,1,115),-30)),
    candy(2,jam(2,roundPolygon(3,174),ring(3,81,-PI/2))),
    candy(2,jam(3,pillow(224,224,54),grid(2,2,109),45)),
    candy(2,jam(1,pillow(151,123,46),pair,-33,-80,-50),jam(0,pillow(151,123,46),pair,56,82,51)),
    candy(3,jam(4,roundPolygon(5,149),ring(5,85,-PI/2))),
    candy(2,...[0,2,3].map((f,i)=>jam(f,pillow(90,152,39),grid(1,2,73),0,(i-1)*107,(i-1)*53))),

    candy(3,jam(0,pillow(256,188,51),grid(3,2,73),-30)),
    candy(3,jam(1,disk(141),ring(6,94,PI/12))),
    candy(3,jam(3,disk(140),[...ring(6,96),at(0,0)])),
    candy(3,jam(2,pillow(227,115,50),trio,-12,-15,-69),jam(4,pillow(227,115,50),trio,12,13,69)),
    candy(2,...[2,0,3,1].map((f,i)=>jam(f,pillow(144,84,41),pair,90*i,114*sin(i*PI/2),-114*cos(i*PI/2)))),
    candy(4,jam(0,roundPolygon(8,148),ring(8,98,PI/8))),

    candy(4,jam(1,pillow(273,145,46),grid(4,2,64),30)),
    candy(4,jam(2,pillow(229,229,52),grid(3,3,69),-15)),
    candy(4,...[3,1,0].map((f,i)=>jam(f,pillow(i===1?272:200,80,36),grid(i===1?4:3,1,58),0,0,(i-1)*96))),
    candy(5,jam(3,disk(150),[...ring(5,109,-PI/2),...ring(5,53,PI/2)])),
    candy(5,jam(0,pillow(256,191,49),grid(4,3,60),-45)),
    candy(6,jam(4,pillow(237,237,56),grid(4,4,55),30)),

    // 25–30. Learn the thread rule, then share diagonal cuts across plates.
    candy(2,jam(5,pillow(244,211,57),[link(-56,-49),at(56,-49),at(-56,49),link(56,49,90)])),
    candy(2,jam(2,disk(77),[link(0,-32),at(0,33)],18,-81,-20),
      jam(0,disk(77),[link(-32,0,90),at(33,0)],-12,81,20)),
    candy(3,jam(6,roundPolygon(6,156),[link(0,-78),at(-85,-8),at(85,-8),link(0,76),center],30)),
    candy(3,jam(3,pillow(251,189,66),woven(grid(3,2,78),0,2),15)),
    candy(3,jam(7,disk(150),[...orbit(6,103,30),link(0,0,15)])),
    candy(3,jam(0,pillow(254,107,43),[at(-82,0),link(0,0,90),at(82,0)],0,0,-68),
      jam(5,pillow(223,110,44),[link(-68,0),at(0,0),link(68,0)],0,0,67)),

    // 31–36. Alternating petals, citrus wheels and staggered orchard rows.
    candy(3,...blossomRing([0,5,6,4],116,146,92,[link(-32,0,90),at(32,0)],15)),
    candy(4,jam(6,disk(149),woven(orbit(8,98,22.5),45,2))),
    candy(4,jam(5,pillow(220,220,60),[...row(2,92,-72),...row(3,76,0),...row(2,92,72)],45)),
    candy(3,...[6,1,7].map((flavor,i)=>jam(flavor,pillow(87,203,41),
      [at(0,-62),link(0,0),at(0,62)],0,(i-1)*101,0))),
    candy(5,jam(2,disk(154),[...orbit(6,111,15),...orbit(3,43,-15)])),
    candy(4,jam(0,pillow(143,221,55),woven(grid(2,3,62),90),0,-78,0),
      jam(6,pillow(143,221,55),woven(grid(2,3,62),90),0,78,0)),

    // 37–42. Multiple jellies share a cut. Finished servings cannot be hit again.
    candy(4,...blossomRing([3,0,6,1,4],116,119,88,grid(2,1,53),-18)),
    candy(4,jam(7,pillow(241,241,63),woven(grid(3,3,71),45,2),15)),
    candy(6,jam(5,disk(156),[...orbit(8,113),...orbit(4,48,45)])),
    candy(4,...blossomRing([5,4,6,0],118,157,83,grid(3,1,47),30)),
    candy(4,jam(0,pillow(221,77,37),[at(-68,0),link(0,0),at(68,0)],0,0,-97),
      jam(3,pillow(294,86,42),grid(4,1,65)),jam(5,pillow(221,77,37),trio,0,0,97)),
    candy(6,jam(4,roundPolygon(8,165),[...orbit(8,114,22.5),...orbit(4,54),center],-15)),

    // 43–48. Stacked orchards, a pinwheel, and the twelve-point harvest.
    candy(6,jam(6,pillow(270,210,56),woven(grid(4,3,60),45),30)),
    candy(7,jam(7,disk(158),[...orbit(10,120,18),...orbit(5,55,54)])),
    candy(4,...[0,7,5,3].map((f,i)=>jam(f,disk(72),[link(0,-34),at(-31,25),at(31,25)],
      90*i,i===0||i===3?-77:77,i<2?-77:77))),
    candy(5,...[4,0,6].map((f,i)=>jam(f,pillow(i===1?287:210,77,37),
      grid(i===1?5:4,1,i===1?55:49),0,0,(i-1)*94))),
    candy(6,jam(5,disk(151),woven(orbit(12,111,15),75,4))),
    candy(6,jam(3,pillow(252,252,54),woven(grid(4,4,55),45),-15)),

    // 49–50. Aligned diagonals make the finale possible without boosters.
    candy(7,jam(6,pillow(268,218,56),grid(5,4,50),45)),
    candy(9,jam(0,disk(165),grid(5,5,51).map((p,i)=>i===12?link(0,0,45):p),15))
  ];
}
const LEVELS = plates();
export const levelCount = LEVELS.length;

// Convex polygon area, centroid and largest inscribed circle at the centroid.
// Knowing the clearance keeps the little faces inside thin slices.
function shape(poly) {
  let twiceArea = 0, x=0, y=0, radius = Infinity, x0=480,x1=0,y0=560,y1=0;
  for (let i=0, a=poly.at(-1); i<poly.length; a=poly[i++]) {
    const b=poly[i], cross=a.x*b.y-b.x*a.y;
    twiceArea+=cross;
    x+=(a.x+b.x)*cross;
    y+=(a.y+b.y)*cross;
    x0=Math.min(x0,b.x); x1=Math.max(x1,b.x);
    y0=Math.min(y0,b.y); y1=Math.max(y1,b.y);
  }
  x/=3*twiceArea; y/=3*twiceArea;
  for (let i=0, a=poly.at(-1); i<poly.length; a=poly[i++]) {
    const b=poly[i], len=Math.hypot(a.x-b.x,a.y-b.y);
    if(len>0.001) radius=Math.min(radius,Math.abs((x-a.x)*(b.y-a.y)-(y-a.y)*(b.x-a.x))/len);
  }
  return {poly, x,y,radius,area:Math.abs(twiceArea/2),x0,x1,y0,y1};
}

function evenness(pieces) {
  const areas=pieces.map(p=>p.area);
  const fraction=Math.min(...areas)/Math.max(...areas);
  return fraction>1-1e-8?100:Math.min(99,Math.round(fraction*100));
}

// Largest remainders keep the displayed shares at 100 even for thirds.
function portions(pieces){
  const area=pieces.reduce((sum,p)=>sum+p.area,0);
  const raw=pieces.map(p=>p.area*100/area),share=raw.map(Math.floor);
  const remainder=100-share.reduce((a,b)=>a+b,0);
  raw.map((x,i)=>({i,f:x-share[i]})).sort((a,b)=>b.f-a.f)
    .slice(0,remainder).forEach(({i})=>share[i]++);
  return share;
}
function serveGuide(c,pieces,alpha){
  const shares=portions(pieces);
  const placed=[];
  c.save();c.globalAlpha=alpha;c.lineWidth=2.5;c.font='18px Lilita One, sans-serif';
  c.textBaseline='middle';c.textAlign='center';
  for(const [i,p] of pieces.entries()){
    const angle=Math.atan2(p.y-CY,p.x-CX);
    let x,y;
    for(let k=0;k<24;k++){
      const a=angle+(k%2?-1:1)*Math.ceil(k/2)*.18;
      x=CX+cos(a)*178;y=CY+sin(a)*168;
      if(!placed.some(q=>Math.abs(x-q.x)<62&&Math.abs(y-q.y)<34))break;
    }
    placed.push({x,y});
    const edge=at(p.x+(x-p.x)*.23,p.y+(y-p.y)*.23);
    const color=evenness(pieces)>=90?'#078870':'#93204d';
    strokeLine(c,edge,{x,y},4,'#fff5d6');strokeLine(c,edge,{x,y},2,color);
    oval(c,edge.x,edge.y,4,4,'#fffbe6');oval(c,edge.x,edge.y,2.4,2.4,color);
    c.beginPath();c.roundRect(x-26,y-14,52,28,14);
    c.fillStyle=color;c.fill();c.strokeStyle='#fff9c5';c.stroke();
    c.fillStyle='#fff';c.fillText(shares[i]+'%',x,y+1);
  }
  c.restore();
}
function line(a,b) {
  const len=Math.hypot(b.x-a.x,b.y-a.y);
  if(len<15) return null;
  const dir = at((b.x-a.x)/len,(b.y-a.y)/len), norm=at(-dir.y,dir.x);
  return {a,b,dir,norm,k:dot(a,norm),from:dot(a,dir),to:dot(b,dir)};
}

// Require most of the chord, not just a few pixels inside a large jelly.
// Dragging part-way through a neighbouring piece can still target one.
function slice(pieces, path) {
  let hits=0, miss='outside';
  let obstacle;
  const next=[], chords=[];
  if(!path) return {next:pieces,hits,chords};
  const {dir,norm,k,from,to}=path;
  for(const p of pieces) {
    if(p.stars.length===1) {next.push(p); continue;}
    const sides=[[],[]], poly=p.poly;
    let lo=Infinity, hi=-Infinity;
    let a=poly.at(-1), da=dot(a,norm)-k;
    for(const b of poly){
      const db=dot(b,norm)-k;
      if((da<0)!==(db<0)){
        const r=da/(da-db);
        const cross=at(a.x+(b.x-a.x)*r,a.y+(b.y-a.y)*r);
        const u=dot(cross,dir);
        lo=Math.min(lo,u); hi=Math.max(hi,u);
        sides[0].push(cross); sides[1].push(cross);
      }
      sides[Number(db>=0)].push(b);
      a=b; da=db;
    }
    const coverage=Math.min(hi,to)-Math.max(lo,from);
    if(coverage < Math.max(12,(hi-lo)*.62)){
      if(coverage>0) {
        miss='short';
        // Warn as soon as the finger reaches a star or its thread, even
        // before the gesture is long enough to separate this piece.
        for(const s of p.stars) {
          const d=dot(s,norm)-k;
          if(s.twin && (d<0)!==(dot(s.twin,norm)<k)){
            const f=at((s.x+s.twin.x)/2,(s.y+s.twin.y)/2);
            if(dot(f,dir)>=from && dot(f,dir)<=to) obstacle={error:'thread',focus:f};
          }
          for(const pt of s.twin?[s,s.twin]:[s]){
            if(Math.abs(dot(pt,norm)-k)<12.5 && dot(pt,dir)>=from && dot(pt,dir)<=to){
              obstacle={error:'star',focus:pt};
            }
          }
        }
      }
      next.push(p); continue;
    }
    const parts=sides.map(shape);
    if(parts.some(q=>q.area<460 || q.radius<6)){miss='edge';next.push(p); continue;}
    const seeds=[[],[]];
    for(const s of p.stars){
      const d=dot(s,norm)-k;
      if(Math.abs(d)<12.5) return {error:'star', hits:0,chords,focus:s};
      if(s.twin){
        const e=dot(s.twin,norm)-k;
        if((e<0)!==(d<0)) return {error:'thread',hits:0,chords,focus:at((s.x+s.twin.x)/2,(s.y+s.twin.y)/2)};
        if(Math.abs(e)<12.5) return {error:'star',hits:0,chords,focus:s.twin};
      }
      seeds[Number(d>=0)].push(s);
    }
    if(p.stars.length && seeds.some(group=>!group.length)) {
      return {error:'empty',hits:0,chords,focus:parts[seeds[0].length?1:0]};
    }
    const seam={a:offset(at(dir.x*lo,dir.y*lo),norm,k), b:offset(at(dir.x*hi,dir.y*hi),norm,k),flavor:p.flavor};
    chords.push(seam);
    next.push(...parts.map((part,i)=>({...part,stars:seeds[i],flavor:p.flavor,split:true,
      normal:offset(at(0,0),norm,i?1:-1),seam})));
    hits++;
  }
  return {next,chords,hits,error:hits?null:(obstacle?.error??miss),focus:hits?null:obstacle?.focus};
}

function across(angle,k) {
  const u=along(angle), n=at(-u.y,u.x), c=offset(at(CX,CY),n,k);
  const half = Math.sqrt(205*205-k*k);
  return line(offset(c,u,-half),offset(c,u,half));
}

// Bounded depth-first search with backtracking. Try offsets in the gaps
// between projected stars, prioritising balanced splits. The same finite
// segment check is used for both input and hints.
function plan(pieces,target,left,budget) {
  if(pieces.length===target) return [];
  if(left<1 || pieces.length*2**left<target || pieces.some(p=>p.stars.length>2**left)) return null;
  const choices=[];
  const unresolved=pieces.filter(p=>p.stars.length!==1);
  for(let j=0;j<12;j++){
    const t=(j+6)%12*PI/12, n=at(-sin(t),cos(t));
    const base=dot(at(CX,CY),n);
    const proj=[];
    for(const p of unresolved) for(const s of p.stars){
      proj.push(dot(s,n)-base);
      if(s.twin) proj.push(dot(s.twin,n)-base);
    }
    proj.sort((a,b)=>a-b);
    const offsets = new Set([0]);
    for (let i=1;i<proj.length;i++) if(proj[i]-proj[i-1]>25) offsets.add((proj[i]+proj[i-1])/2);
    for(const p of unresolved) if(!p.stars.length) offsets.add(dot(p,n)-base);
    for(const k of offsets){
      if(--budget.n<0) return null;
      const l=across(t,k), trial=slice(pieces,l);
      if(!trial.hits || trial.next.length>target) continue;
      if(trial.next.length===target) return [l];
      if(left===1) continue;
      const margin = proj.length ? Math.min(...proj.map(s=>Math.abs(s-k))) : 0;
      const cost=trial.next.reduce((sum,p)=>sum+p.stars.length**2+p.area**2/1e8,0) - margin * 0.18;
      choices.push({l,trial,cost});
    }
  }
  choices.sort((a,b)=>a.cost-b.cost);
  for(const {l,trial} of choices) {
    if(budget.n<=0) break;
    const solution=plan(trial.next,target,left-1,budget);
    if(solution) return [l,...solution];
  }
  return null;
}

// Decorative layers are baked on demand at up to 2×. Only eyes, candy
// gleams, input trails and springs need to be updated on each frame.
function surface(width,height,paint,scale=2) {
  const canvas = document.createElement('canvas');
  canvas.width=Math.ceil(width*scale); canvas.height=Math.ceil(height*scale);
  const c=canvas.getContext('2d');
  c.scale(canvas.width/width,canvas.height/height);
  paint(c);
  return canvas;
}
function gradient(g, colors) {
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1), color));
  return g;
}
const linear = (c,x,y,X,Y,...colors) => gradient(c.createLinearGradient(x,y,X,Y), colors);
const glow = (c,x,y,r,...colors) => gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
function oval(c,x,y,rx,ry,color,rot=0) {
  c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,rot,0,TAU); c.fill();
}
function path(c,pts,fill,stroke,w=1) {
  c.beginPath(); c.moveTo(pts[0].x,pts[0].y);
  for(let i=1;i<pts.length;i++) c.lineTo(pts[i].x,pts[i].y);
  c.closePath();
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
}
function shine(c,x,y,r,fill='#fff') {
  c.save(); c.translate(x,y); c.fillStyle=fill; c.beginPath();
  c.moveTo(0,-r*1.15);
  for (let i=0;i<4;i++){
    c.quadraticCurveTo(r*.12,-r*.12,r*1.15,0);
    c.rotate(PI/2);
  }
  c.fill(); c.restore();
}
function heart(c,x,y,r,color) {
  c.save(); c.translate(x,y); c.scale(r,r);
  c.fillStyle=color;
  c.beginPath(); c.moveTo(0,.9);
  c.bezierCurveTo(-2,-.43,-.5,-1.36,0,-.55); c.bezierCurveTo(.5,-1.36,2,-.43,0,.9); c.fill();
  c.restore();
}
function leaf(c,x,y,r,angle){
  c.save(); c.translate(x,y); c.rotate(angle);
  c.scale(r,r);
  c.fillStyle=linear(c,-.38,-.77,.49,.48,'#dbf345','#8bd539','#47ac43','#147a4b');
  c.beginPath(); c.moveTo(0,.95);
  c.bezierCurveTo(-.86,.45,-.48,-.52,.05,-1);
  c.bezierCurveTo(.5,-.45,.8,.5,0,.95); c.fill();
  c.clip(); c.shadowColor='transparent';
  c.beginPath(); c.moveTo(.05,-1); c.quadraticCurveTo(-.18,0,0,1);
  c.lineTo(.75,1); c.lineTo(.75,-1); c.fillStyle='#0f613f42'; c.fill();
  c.lineCap='round'; c.strokeStyle='#ecff8a99'; c.lineWidth=.042;
  c.beginPath(); c.moveTo(0,.92); c.quadraticCurveTo(-.14,0,.04,-.93); c.stroke();
  if(r>19){
    c.lineWidth=.026; c.strokeStyle='#f2ffc670';
    c.beginPath();
    for(const sign of [-1,1])for(const v of [-.16,.16,.48]){
      c.moveTo(-.05,v); c.quadraticCurveTo(.12*sign,v-.03,.36*sign,v-.36);
    }
    c.stroke();
  }
  c.restore();
}
function berry(c,x,y,s,angle){
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(s,s);
  c.beginPath(); c.moveTo(0,-24);
  c.bezierCurveTo(-39,-35,-32,9,-11,26); c.bezierCurveTo(4,40,19,22,25,2);
  c.bezierCurveTo(33,-23,19,-31,0,-24);
  c.fillStyle=glow(c,-12,-12,44,'#ffaaa0','#ff4a36','#f5173c','#d80839','#a20d40'); c.fill();
  c.shadowColor='transparent';
  c.save(); c.clip(); c.shadowColor='transparent';
  c.lineWidth=3; c.strokeStyle=linear(c,0,-20,0,30,'#fff79b88','#ffffff00','#ffaca093');
  c.stroke();
  c.fillStyle=glow(c,12,20,19,'#ff812997','#ff375700'); c.fillRect(-12,-3,37,37);
  for(let i=0;i<4;i++)for(let j=0;j<5-i;j++){
    const x=(2*j-4+i)*(4.7+i*.23), y=i*10-11+.012*x*x+.77*sin(3*j+i);
    oval(c,x+.4,y+1,2.7,3.8,'#ff978386',x/42);
    oval(c,x,y,2.7,3.6,'#b1053899',x/42);
    oval(c,x+.2,y+.45,1.36,2.25,linear(c,x,y-1,x,y+3,'#fff7ba','#ffae4a'),x/42);
    oval(c,x-.43,y-.35,.6,.74,'#fffbd9');
  }
  oval(c,-14,-12,8,4,'#fffad97c',-.62);
  oval(c,-19,-9,3,1.6,'#ffffffec',-.8);
  oval(c,-21,-4,1.4,1.6,'#fff');
  c.restore();
  for(let i=-2;i<=2;i++) leaf(c,i*6,-21+6*cos(i),11+i%2*2,PI-i*.96);
  leaf(c,3,-27,11,.4);
  c.restore();
}
function blossom(c,x,y,r) {
  c.save(); c.translate(x,y); c.scale(r,r);
  c.shadowColor='transparent';
  oval(c,.08,.17,1.13,1.1,glow(c,.08,.17,1.13,'#9c143977','#a5355659','#a4364b00'));
  for(let i=0;i<6;i++){
    oval(c,0,-.55,.34,.47,linear(c,-.18,-.03,.26,-.85,'#ffba75','#fff1cc','#fff','#ffeff5'));
    oval(c,-.06,-.59,.035,.23,'#ffdfba52',-.18);
    c.rotate(PI/3);
  }
  oval(c,0,0,.36,.36,glow(c,-.11,-.14,.49,'#fff6ab','#ffbf2b','#ee6a29'));
  oval(c,-.12,-.16,.09,.06,'#fff8cc',-.65);
  c.restore();
}
// Each set of six plates has its own picnic cloth, with gold trim for the finale.
const fabrics=[
  ['#ffd6bb','#ffb8b6','#fc8c99','#e6597d','#ff83a0','#ed577c'],
  ['#fff4bc','#ffcb86','#ffa669','#eb7655','#ffad73','#ee7465'],
  ['#dcffdd','#a1e7dc','#6bcfd5','#269eb8','#7ee3d2','#49b5bf'],
  ['#ffe3f8','#d6b8fa','#a18cfa','#8655d0','#c484ef','#a16ade'],
  ['#fffaba','#b1ec80','#55b68b','#fc6276','#ffb49a','#e54574'],
  ['#fffcd2','#ffbf90','#e07969','#368db4','#7ddabc','#397eae'],
  ['#fff0fa','#ebacf1','#ae72d4','#9160c5','#f68db2','#ab4aa9'],
  ['#9dbbff','#827bcc','#623b9f','#3763ae','#b993ed','#5248c9'],
  ['#ffdf96','#fb8b87','#a94bc3','#b62b67','#ff7877','#ce4759']
];
function cutlery(c,x,y,side) {
  c.save(); c.translate(x,y); c.rotate(side*.14);
  c.shadowColor='#872d4b55'; c.shadowBlur=13; c.shadowOffsetY=9;
  const gold=linear(c,-31,0,31,0,'#af4a0e','#ffcc5e','#fff9d2','#fff198','#ffbb40','#dc7417','#fff9dc');
  c.beginPath(); c.roundRect(-8,-80,16,197,7);
  c.fillStyle=gold; c.fill();
  if(side>0){
    oval(c,0,-107,33,50,gold);
    c.shadowColor='transparent';
    oval(c,0,-107,29,45,linear(c,-19,-140,26,-67,'#b24c1e','#f79426','#ffd96b','#fff5c4','#e89631'));
    oval(c,-9,-134,14,5.2,'#fffecc81',-.67);
    oval(c,12,-88,6,17,'#ffffffc9',.42);
    oval(c,17,-109,3,4.2,'#fffdf6cc',.12);
  } else {
    c.fillStyle=gold; c.beginPath();
    c.moveTo(-7,-59); c.quadraticCurveTo(-29,-66,-28,-91);
    for(let i=0;i<4;i++) {
      const a=-28+15*i;
      c.lineTo(a+1,-147); c.quadraticCurveTo(a+5,-160,a+10,-147);
      c.lineTo(a+11,-91);
      if(i<3)c.quadraticCurveTo(a+13,-83,a+15,-91);
    }
    c.quadraticCurveTo(29,-66,7,-59); c.closePath(); c.fill();
    c.shadowColor='transparent';
    c.strokeStyle='#ffd67e'; c.lineWidth=1; c.stroke();
    for(let i=0;i<4;i++){
      oval(c,-25+i*15,-121,1.3,28,'#fffef7bd');
    }
  }
  c.shadowColor='transparent';
  c.beginPath(); c.roundRect(-16,0,32,150,16); c.fillStyle=gold;
  c.shadowColor='#91214472'; c.shadowBlur=13; c.shadowOffsetX=4; c.shadowOffsetY=7;
  c.fill(); c.shadowColor='transparent';
  c.strokeStyle='#b76423'; c.lineWidth=1.2; c.stroke();
  c.beginPath(); c.roundRect(-13,4,26,142,13);
  c.fillStyle=linear(c,-13,0,13,0,'#b21c47','#ff789c','#ffc1bf','#ff6780','#ed285d','#ac1149'); c.fill();
  for(const y of [-4,2,7]){
    c.fillStyle=linear(c,-13,0,13,0,'#c05a19','#fffbd5','#ffda61','#d7651a');
    c.beginPath(); c.roundRect(-13,y,26,4,2); c.fill();
  }
  oval(c,-8,65,1.1,41,'#fff5eb9f');
  heart(c,0,130,10,'#a7273b'); heart(c,0,128,10,'#fff5bc'); shine(c,0,22,7,'#fff3c7');
  c.restore();
}

function picnic(c,chapter,view){
  const [light,base,shade,border,cloth,fold]=fabrics[chapter];
  const {w,h,s,tx,ty}=view;
  const left=-tx/s, top=-ty/s, width=w/s, height=h/s;
  const right=left+width, bottom=top+height;
  c.translate(tx,ty); c.scale(s,s);
  c.fillStyle=linear(c,left,top,left+170,bottom,light,base,shade);
  c.fillRect(left-1,top-1,width+2,height+2);
  c.save(); c.translate(CX,top+height/2); c.rotate(-.19); c.fillStyle='#fff5e14b';
  const reach=Math.ceil(Math.hypot(width,height)/98)+1, extent=reach*49;
  for(let i=-reach;i<=reach;i++){
    c.fillRect(i*49,-extent,25,extent*2); c.fillRect(-extent,i*49,extent*2,25);
    c.fillRect(i*49+29,-extent,1.5,extent*2); c.fillRect(-extent,i*49+29,extent*2,1.5);
  }
  c.restore();
  c.fillStyle=glow(c,CX-width*.13,top+height*.18,Math.max(width*.8,height),'#fff8bf98','#fffad92c','#ad1e450f');
  c.fillRect(left-1,top-1,width+2,height+2);

  // A folded napkin with two rows of white running stitches.
  c.save(); c.translate(27,292); c.rotate(.44);
  c.shadowColor='#96163744'; c.shadowBlur=20; c.shadowOffsetY=10;
  const napkin=Math.max(290,width*.41);
  c.fillStyle=linear(c,-napkin*.6,0,205,52,border,cloth,border,fold,cloth);
  c.fillRect(-napkin,0,napkin+220,height); c.shadowColor='transparent';
  c.fillStyle=linear(c,0,0,0,70,'#ffdaab61','#ffffff00','#940d510d');
  c.fillRect(-napkin,0,napkin+220,height);
  c.strokeStyle='#ffdee1'; c.lineWidth=1.5; c.setLineDash([5,4]);
  c.strokeRect(6-napkin,6,napkin+208,height-12);
  c.strokeRect(11-napkin,11,napkin+198,height-22); c.restore();

  // Soft oblique bands of daylight on the cloth and a cooler contact shadow.
  c.fillStyle=linear(c,left,top,CX+width*.23,bottom,
    '#fff4ca51','#fff1de00','#f0806618','#fff4bb56','#fffdec14','#b1335315','#fff4dc23');
  c.fillRect(left-1,top-1,width+2,height+2);
  oval(c,CX+7,CY+23,276,265,glow(c,CX+7,CY+23,265,'#7a1c4977','#7a1c4961','#74144552','#7a1c4900'));

  if(width>740){
    for(const side of [-1,1]) {
      const x=CX+side*(282+(width-740)*.21);
      cutlery(c,x,CY+15,side);
      shine(c,x+side*33,CY-144,9,'#ffffef');
      shine(c,x-side*34,CY+107,6,'#ffffef');
    }
  }

  const disc=(dy,r,fill)=>oval(c,CX,CY+dy,r,r,fill);
  const circle=(r,w,color)=>{
    c.beginPath(); c.arc(CX,CY,r,0,TAU); c.strokeStyle=color; c.lineWidth=w; c.stroke();
  };
  c.save(); c.shadowColor='#8a314888'; c.shadowBlur=30; c.shadowOffsetY=21;
  disc(8,223,'#bb726c'); c.restore();
  disc(8,224,linear(c,12,0,452,0,'#53aaa7','#155e74','#38a5b0','#278595','#3b949f'));
  disc(3,224,linear(c,0,37,320,459,'#fcffec','#d2fff4','#95e2e2'));
  const gilded=chapter===8;
  disc(0,222,gilded ? linear(c,97,62,342,465,'#ffe683','#ffba32','#ec7945') :
    linear(c,97,62,342,465,'#9df9da','#6cdbcf','#34b9bc'));
  circle(219,3,linear(c,60,125,385,470,'#fff','#efffdf26','#00688872'));
  circle(215,1,'#fffcc880'); circle(209,3,linear(c,79,65,430,458,'#e99430','#fff4a0','#eca039','#ffbd48'));
  disc(0,207,linear(c,223,65,223,465,'#fffff9','#fff9e8','#ffeeca','#fffef3'));
  circle(204,1,'#ffbf7c');
  for(let i=0;i<52;i++){
    c.save(); c.translate(CX,CY); c.rotate(i*TAU/52);
    if(i%4===0) heart(c,0,-194,6.7,'#ff8793');
    else if(i%2===0) shine(c,0,-194,5,'#ffb84c');
    else oval(c,0,-194,1.7,1.7,'#ffb59d');
    c.restore();
  }
  disc(0,184,linear(c,118,85,324,436,'#dea78c','#ffdebd','#ffebc7','#ffffff'));
  disc(5,179,linear(c,140,82,336,420,'#edc2b0','#ffebd3','#fff2d9','#fffbf5'));
  disc(7,176,glow(c,228,282,176,'#fffef5','#fffef5','#fff8ef','#fff9ec','#fffafa00'));
  circle(184,1.5,'#f3aa687d');
  c.save(); c.lineCap='round';
  for(const [radius,start,end,thickness] of [[218,3.92,4.39,4],[217,4.43,4.5,3],[217,.84,1.12,2],[181,.04,.53,3]]){
    c.strokeStyle='#fffff5b0'; c.lineWidth=thickness;
    c.beginPath(); c.arc(CX,CY,radius,start,end); c.stroke();
  }
  c.restore();
  // Anchor the fruit to the cloth edges, independent of the play surface.
  const magnification=clamp(1+(Math.max(width,height)-560)/960,1,1.83);
  function corner(x,y,ax,ay){
    c.save(); c.translate(x,y); c.scale(magnification,magnification); c.translate(-ax,-ay);
    c.shadowOffsetY=6; c.shadowColor='#b13d4c64'; c.shadowBlur=10;
  }
  corner(left,top,0,0);
  leaf(c,28,50,37,-1.12); leaf(c,74,37,29,-.25);
  berry(c,42,55,1.27,-.67); blossom(c,89,72,14);
  c.restore();
  corner(right,bottom,480,560);
  leaf(c,410,517,36,-.7); leaf(c,459,506,34,.49);
  berry(c,441,492,1.5,.86); berry(c,389,535,.9,.29);
  blossom(c,448,540,19);
  c.restore();
  corner(right,top,480,0);
  leaf(c,429,34,27,-1.23); leaf(c,468,28,31,.54);
  blossom(c,443,53,25);
  c.restore();
  corner(left,bottom,0,560);
  leaf(c,20,513,31,-.82); leaf(c,66,523,29,1.76);
  blossom(c,47,497,25); blossom(c,16,544,16);
  c.restore();
  for (const [x,y,r] of [[.23,.04,8],[.29,.13,5],[.84,.16,6],[.96,.28,8],[.15,.8,7],[.79,.87,5],[.73,.95,8],[.06,.25,5]]) {
    const u=left+x*width,v=top+y*height;
    if(Math.hypot(u-CX,v-CY)>231) shine(c,u,v,r*magnification,'#ffffe8');
  }
}

// Syrup, midtone, sunlit edges, fine outline and reflected light.
const flavors=[
  ['#a50640','#f4055a','#ff5681','#ffb6a1','#fff5ba'],
  ['#bd5b10','#ff9313','#ffcf2c','#ffe26e','#fffbc4'],
  ['#047892','#02bab4','#28eba4','#8dfb9e','#ffffc5'],
  ['#6012af','#9630ec','#c977f9','#f8a0fa','#ffefd5'],
  ['#154ab7','#087fea','#21cafd','#80f6fb','#fffac6'],
  ['#c83231','#f95532','#ff8c50','#ffc876','#fff9cb'],
  ['#398223','#6bbd20','#abeb46','#d6fc74','#fffedc'],
  ['#34319f','#6045d7','#8c83ff','#acbcff','#fffada']
];

// Cut pieces have a damped centre of mass and a ring of elastic edge nodes.
// Long chords gain extra samples, so the soft interior bends independently of
// the corners. The solver always uses the undeformed resting coordinates.
function elasticBody(p,impulse,dir) {
  const skin=[], n=p.normal;
  for(let i=0;i<p.poly.length;i++){
    const a=p.poly[i], b=p.poly[(i+1)%p.poly.length];
    const length=Math.hypot(b.x-a.x,b.y-a.y);
    const count=Math.ceil(length/10);
    for(let j=0;j<count;j++){
      const x=a.x+(b.x-a.x)*j/count, y=a.y+(b.y-a.y)*j/count;
      const distance=n?Math.abs((x-p.seam.a.x)*n.x+(y-p.seam.a.y)*n.y):0;
      const velocity=n?impulse*Math.exp(-distance/25)*(.64+.19*sin(.08*(x+y))):0;
      skin.push({x,y,u:x,v:y,vx:n?n.x*velocity:0,vy:n?n.y*velocity:0,ax:0,ay:0});
    }
  }
  return {skin,age:0,impulse,dir};
}

function flex(body,p,dt,touch,swipe) {
  const {skin}=body;
  // Semi-implicit integration, substepped separately from the renderer.
  const steps=clamp(Math.ceil(dt*100),1,16);
  const h=Math.min(dt/steps,1/90);
  for(let j=0;j<steps;j++){
    for(let i=0;i<skin.length;i++){
      const q=skin[i], a=skin[(i+skin.length-1)%skin.length], b=skin[(i+1)%skin.length];
      const dx=q.x-q.u, dy=q.y-q.v;
      let press=0;
      if(touch){
        const d2=(touch.x-q.u)**2+(touch.y-q.v)**2;
        press=14*Math.exp(-d2/1800);
        if(swipe && dot(q,swipe.dir)>swipe.from-10 && dot(q,swipe.dir)<swipe.to+10){
          const side=dot(q,swipe.norm)-swipe.k;
          press+=6*Math.exp(-side*side/360);
        }
      }
      const force=press/Math.max(20,Math.hypot(p.x-q.u,p.y-q.v));
      q.ax=465*((p.x-q.u)*force-dx)-10*q.vx+260*((a.x-a.u)+(b.x-b.u)-2*dx);
      q.ay=465*((p.y-q.v)*force-dy)-10*q.vy+260*((a.y-a.v)+(b.y-b.v)-2*dy);
    }
    for(const q of skin){
      q.vx+=q.ax*h; q.vy+=q.ay*h;
      q.x+=q.vx*h; q.y+=q.vy*h;
    }
  }
}

const finishes=[
  ['Berry Glass','莓果水晶'],['Citrus Fizz','橘子气泡'],['Mint Frost','薄荷冰晶'],
  ['Plum Blossom','紫梅花语'],['Orchard Hearts','果园爱心'],['Peach Sunset','落日蜜桃'],
  ['Cherry Swirl','樱花漩涡'],['Night Sky','星夜流光'],['Royal Honey','鎏金蜂蜜']
];
function enamel(c,p,chapter){
  if(!chapter || p.radius<22) return;
  c.save();
  c.translate(p.x,p.y); c.rotate(-.39);
  const r=p.radius;
  // An embossed pattern beneath the glaze changes with each chapter.
  c.globalAlpha=.26;
  for(let i=0;i<8;i++){
    c.rotate(PI/4);
    if(chapter===1 || chapter===5) {
      c.beginPath(); c.arc(0,0,r*.81,.12,.70); c.lineWidth=r*.09; c.strokeStyle='#fff5bc'; c.stroke();
      oval(c,0,-r*.72,3,3,'#fff');
    }else if(chapter===2 || chapter===7){
      shine(c,0,-r*.72,6+i%3*3,'#fff');
      oval(c,12,-r*.77,2,2,'#fff');
    }else if(chapter===4 || chapter===8){
      heart(c,0,-r*.74,r*.1,chapter===8?'#fff299':'#fff');
    }else{
      for(let k=0;k<5;k++){
        c.save();c.translate(0,-r*.72);c.rotate(k*TAU/5);
        oval(c,0,-r*.072,r*.042,r*.062,'#fff');c.restore();
      }
    }
  }
  c.restore();
}

// Soft fruit suspended just under the syrup. Bake the seeds and pulp once,
// then clip to the moving outline so the inclusions stay under the glaze.
function strawberryCore(){
  return surface(270,252,c=>{
    c.translate(135,126);
    function fruit(x,y,size,tilt) {
      c.save(); c.translate(x,y); c.rotate(tilt); c.scale(size,size);
      c.beginPath(); c.moveTo(0,-.9);
      c.bezierCurveTo(-1.5,-1.4,-1.05,.34,-.18,1.05);
      c.bezierCurveTo(.28,1.58,1.78,-1.13,.32,-1.01); c.closePath();
      c.fillStyle=glow(c,0,-.21,1.33,'#fff4c9','#ffb890','#ff542f','#c40247');c.fill();
      c.strokeStyle='#e61038'; c.lineWidth=.076; c.stroke();
      c.clip();
      for(let i=0;i<14;i++){
        const a=i*TAU/14;
        const dx=cos(a)*.76,dy=sin(a)*.91-.05;
        c.strokeStyle='#fff4c971'; c.lineWidth=.042;c.beginPath();
        c.moveTo(0,-.24);c.quadraticCurveTo(.66*dx,.53*dy,dx,dy);c.stroke();
        oval(c,dx,dy,.076,.046,'#fff9be',a);
      }
      oval(c,0,-.46,.21,.68,'#ffecbe',-.07); c.restore();
    }
    c.globalAlpha=.35;
    fruit(-71,61,24,-.73); fruit(74,-57,27,.6);
    c.globalAlpha=.21;
    fruit(54,73,16,1.13); fruit(-32,-67,15,1.27);
    c.globalAlpha=.32;
    for(const [x,y,r] of [[-32,74,7],[84,33,8],[33,-70,5],[-85,-36,6]]){
      c.save();c.translate(x,y);c.rotate(y*.27);
      c.beginPath();c.roundRect(-r,-r,2*r,2*r,r*.38);
      c.fillStyle=linear(c,-r,-r,r,r,'#fff4b8','#fa632a','#ab1436');c.fill();c.restore();
    }
  });
}
function paintJelly(c,p,poly,chapter,core){
  const {x0,x1,y0,y1,flavor:f,radius:r}=p;
  const w=x1-x0, h=y1-y0, depth=Math.min(p.split?7:17,r*.24);
  const [low,mid,high,top,rim]=flavors[f];
  c.save();
    c.lineJoin='round'; c.lineCap='round';
    c.save();
    c.translate(0,depth); c.shadowColor=low+'8a'; c.shadowBlur=depth*1.7; c.shadowOffsetX=3;c.shadowOffsetY=7;
    path(c,poly,low); c.restore();
    const wall = linear(c,x0,0,x1,0,low,high,mid,low,mid,high,top,mid,low);
    for(let j=Math.ceil(depth);j>0;j-=2) {
      c.save(); c.translate(0,j);
      path(c,poly,wall,j===Math.ceil(depth)?low:wall,2);
      c.restore();
    }
    path(c,poly,linear(c,x0,y0,x0+w*.22,y1,top,high,mid,mid,high,top),low,1.4);
    c.save(); c.clip();
    const bevel=Math.min(23,r*.4);
    const center = glow(c,p.x-w*.11,p.y-h*.08, Math.max(w,h)*.59, high+'c7',high+'65',mid+'33',low+'9c');
    path(c,poly,center);
    if(core) c.drawImage(core,CX-135,CY-126,270,252);
    // Sunlit upper edge, darker internal reflection and warm transmitted
    // light at the base approximate the curved rim of a translucent mould.
    path(c,poly,null,linear(c,x0,y0,x1,y1,'#fffdea41',low+'1f',low+'37'),bevel*2.55);
    path(c,poly,null,linear(c,x0,y0,x0+w*.29,y1,'#fffff2a8','#fff2f055',low+'42','#fff5c365'),bevel*1.74);
    path(c,poly,null,linear(c,x0,y0,x0+w*.6,y1,'#fffdf5e6','#ffffff84','#ffffff01','#fff9b8aa'),bevel*.83);
    path(c,poly,null,linear(c,x0,y0,x0+w*.6,y1,'#fff','#ffffff88',low+'95'),3.2);
    if(!p.split && r>41){
      const caustic=glow(c,p.x+w*.19,y1,h*.44,rim+'ac',top+'60',high+'00');
      c.fillStyle=caustic; c.fillRect(x0,y0,w,h);
      c.fillStyle=linear(c,x0,y0,x0+w*.18,y0+h*.55,'#fff9f899','#fff4ea4f','#fff6ef0b');
      c.beginPath();c.moveTo(x0-8,y0-8); c.lineTo(x1+4,y0-8); c.lineTo(x1+4,y0+h*.15);
      c.bezierCurveTo(x1-w*.23,y0+h*.48,x0+w*.31,y0+h*.17,x0-8,y0+h*.63);
      c.closePath();c.fill();
    }
    enamel(c,p,chapter);
    // Soft reflections along the lower edge and across the upper left.
    c.save(); c.translate(0,-bevel*.5);
    path(c,poly,null,linear(c,x0,y0,x0,y1,'#ffffff00','#ffffff00','#fff8bc77'),bevel*.36);
    c.restore();
    let seed=1+Math.round(p.area);
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<p.area/1490;i++){
      const x=x0+rand()*w, y=y0+rand()*h;
      const rr=1.1+rand()*3.8;
      if(Math.hypot(x-p.x,y-p.y)<r*.68) continue;
      if(i%7===0) {shine(c,x,y,rr*1.6,'#fff6c577'); continue;}
      oval(c,x,y,rr,rr,linear(c,x,y-rr,x,y+rr,'#ffffff93',low+'40','#ffffff10',rim+'ad'));
      oval(c,x-.3*rr,y-.5*rr,.31*rr,.23*rr,'#ffffffe6',-.4);
    }
    // Stroke only a portion of the silhouette, not the freshly cut edge.
    if(!p.split || r>53) {
      const p0=at(p.x,p.y);
      const inner=poly.map(q=>offset(q,at(p0.x-q.x,p0.y-q.y),.135));
      c.save();
      c.beginPath(); c.moveTo(inner[0].x,inner[0].y);
      for(const q of inner) c.lineTo(q.x,q.y);
      c.closePath();
      c.strokeStyle=linear(c,x0,y0,x0+w*.36,y0+h*.31,'#fff','#ffffffe2','#ffffff09');
      c.lineWidth=Math.min(8,r*.12); c.stroke();
      c.restore();
      if(!p.split){
        oval(c,p.x-r*.65,p.y-r*.6,r*.2,r*.079,'#ffffffc9',-.62);
        oval(c,p.x-r*.69,p.y-r*.62,r*.127,r*.044,'#ffffffef',-.64);
        oval(c,p.x-r*.82,p.y-r*.4,r*.047,r*.061,'#fff',.47);
        oval(c,p.x-r*.86,p.y-r*.28,r*.022,r*.026,'#fff');
        oval(c,p.x+r*.48,p.y-r*.71,r*.14,r*.041,'#fffcf091',.21);
        oval(c,p.x+r*.66,p.y-r*.62,r*.037,r*.023,'#fffcf0ed',.42);
        oval(c,p.x+r*.66,p.y+r*.57,r*.11,r*.039,'#fffac28a',-.82);
      }
    }
    // A fresh cross-section reveals glossy syrup and tiny fruit pips.
    if(p.seam) {
      const {a,b}=p.seam,n=p.normal;
      const len=Math.hypot(a.x-b.x,a.y-b.y);
      const u=at((b.x-a.x)/len,(b.y-a.y)/len), d=Math.min(14,r*.32);
      const tone=linear(c,a.x,a.y,a.x+d*n.x,a.y+d*n.y,rim,top,high,mid+'00');
      strokeLine(c,a,b,d*2,tone);
      for(let i=6;i<len-3;i+=13){
        const pt=offset(offset(a,u,i),n,d*(.28+.15*cos(i)));
        oval(c,pt.x,pt.y,Math.min(2.8,d*.28),Math.min(1.6,d*.13),rim+'e0',Math.atan2(u.y,u.x));
      }
      strokeLine(c,a,b,3,rim);
    }
    c.restore();
    path(c,poly,null,linear(c,x0,y0,x1,y1,rim,'#fffdf593',low+'99'),1.25);
    c.restore();
}
function prepareJelly(p,chapter,core) {
  return surface(p.x1-p.x0+44,p.y1-p.y0+58,c=>{
    c.translate(22-p.x0,22-p.y0);
    paintJelly(c,p,p.poly,chapter,core);
  });
}
function drawEyes(c,p,t,excited,aim) {
  const r=Math.min(118,p.radius);
  if(r<12 || p.stars.length) return;
  const phase=t+p.x*.015;
  const blink=(phase%3.7)<.14;
  c.save(); c.translate(p.x,p.y+r*.04); c.scale(r/89,r/89);
  const ink='#541533';
  for(const dir of [-1,1]){
    c.save(); c.translate(dir*32,0);
    oval(c,dir*16,17,21,11,linear(c,0,7,0,28,'#ff8f9a','#ff427b','#fb245993'));
    oval(c,dir*17,14,14,4,'#ffbcb450',dir*.04);
    for(let i=-1;i<=1;i++) oval(c,dir*16+i*6,16,1.5,4.15,'#fff8daa6',.43);
    if(excited || blink) {
      c.beginPath(); c.moveTo(-10,2); c.quadraticCurveTo(0,-14,10,2);
      c.strokeStyle=ink;c.lineWidth=5.8;c.lineCap='round';c.stroke();
    } else {
      const dx=aim?clamp((aim.x-p.x)*.025,-5,5):sin(t*.9)*1.65, dy=aim?clamp((aim.y-p.y)*.017,-4,4):0;
      oval(c,dx,dy-5,15.2,18.1,'#ffd7d69e');
      oval(c,dx,dy-6,14.5,17.2,linear(c,0,-21,0,11,'#601634','#250820','#391128','#a33854'));
      oval(c,dx,dy-10,12,12,'#16071edc');
      oval(c,dx-4.7,dy-12.9,5.2,5.7,'#fff',.42);
      oval(c,dx+6,dy-3,2.65,2.8,'#fff4e9');
      oval(c,dx+3,dy+6,4.9,1.7,'#ffa882cc',-.29);
    }
    c.restore();
  }
  c.fillStyle=linear(c,0,8,0,25,'#3b0826','#8d1239');
  c.beginPath(); c.moveTo(-15,8); c.quadraticCurveTo(0,11,15,8);
  c.bezierCurveTo(16,40,-16,40,-15,8); c.fill();
  c.clip(); oval(c,1,31,14,11,glow(c,-1,25,9,'#ffa1ac','#ff6089'));
  c.restore();
}
function drawStar(c,x,y,r,phase,done){
  c.save(); c.translate(x,y); c.rotate(sin(phase)*.12); c.scale(r,r);
  c.lineJoin='round';
  const shape=range(10,i=>offset(at(0,0),along(-PI/2+i*PI/5),i%2?.52:1));
  c.save(); c.translate(0,.13);
  path(c,shape,'#cb570c','#cc5711',.31); c.restore();
  path(c,shape,linear(c,0,-.85,0,.7,'#fff8a9','#ffdc27','#ffac18'),done?'#f4fff3':'#fff6bb',.18);
  oval(c,-.27,-.28,.21,.09,'#fffce9',-.4);
  if(done){
    c.beginPath(); c.moveTo(-.31,0); c.lineTo(-.06,.22); c.lineTo(.35,-.23);
    c.lineWidth=.21;c.lineCap='round';c.strokeStyle='#6a4609';c.stroke();
  }
  c.restore();
}
function drawServing(c,s,phase,done){
  if(!s.twin) return drawStar(c,s.x,s.y,14.4,phase,done);
  const b=s.twin;
  c.save(); c.lineCap='round';
  strokeLine(c,s,b,10,'#fff7dd'); strokeLine(c,s,b,6,'#c83067');
  strokeLine(c,s,b,2,'#ff91a9');
  drawStar(c,s.x,s.y,10.8,phase,done);
  drawStar(c,b.x,b.y,10.8,phase,done);
  const x=(s.x+b.x)/2, y=(s.y+b.y)/2;
  heart(c,x,y,8,'#fffbe8'); heart(c,x,y,5.7,'#e72760');
  c.restore();
}

function ribbon(c,view,label,hue='rose') {
  c.save(); c.translate(CX,view.labelY); c.scale(view.labelScale,view.labelScale);
  c.font='900 19px "Nunito", "Arial Rounded MT Bold", "PingFang SC", sans-serif';
  const scale=Math.min(1,243/c.measureText(label).width);
  const half=Math.max(90,c.measureText(label).width*scale/2+25);
  const [shade,mid,bright]={
    rose:['#ac1744','#f32b61','#ff92a1'],mint:['#017766','#00b48f','#68eab5'],
    warn:['#b24818','#ee722d','#ffbc5b'],bad:['#aa1846','#cf164e','#ff636e']
  }[hue];
  c.lineJoin='round';
  for (const dir of [-1,1]) {
    c.save(); c.scale(dir,1);
    const wing=linear(c,half-1,2,half+29,-1,shade,mid,bright,mid);
    path(c,[at(half-18,-8),at(half+30,-7),at(half+19,9),at(half+26,26),at(half-19,25)],wing,shade,1.7);
    path(c,[at(half-19,17),at(half-19,25),at(half-1,18)],shade);
    strokeLine(c,at(half,-4),at(half+25,-4),1.35,'#fff4b99f');
    strokeLine(c,at(half-9,22),at(half+21,23),1.5,'#fff4b979');
    c.restore();
  }
  c.beginPath(); c.roundRect(-half,-18,2*half,40,11);
  c.fillStyle=shade; c.fill();
  c.beginPath(); c.roundRect(-half,-21,2*half,40,11);
  c.fillStyle=linear(c,0,-21,0,19,bright,mid,mid,shade); c.fill();
  c.lineWidth=1.6; c.strokeStyle=shade; c.stroke();
  c.beginPath(); c.roundRect(-half+2,-19,2*half-4,36,9);
  c.strokeStyle=linear(c,0,-19,0,17,'#fff5cf','#ffb07476','#ffecaa'); c.lineWidth=1.4; c.stroke();
  c.beginPath(); c.roundRect(-half+4,-18,2*half-8,13,8);
  c.fillStyle=linear(c,0,-19,0,-5,'#fff8db62','#ffffff0f'); c.fill();
  for(const sign of [-1,1])shine(c,sign*(half-13),-1,4,'#fff4bb');
  c.fillStyle='#fff7e8'; c.textAlign='center'; c.textBaseline='middle';
  c.scale(scale,1); c.lineWidth=3; c.strokeStyle=shade;
  c.strokeText(label,0,1); c.fillText(label,0,0); c.restore();
}
function strokeLine(c,a,b,width,color) {
  c.beginPath(); c.moveTo(a.x,a.y); c.lineTo(b.x,b.y);
  c.lineWidth=width; c.strokeStyle=color; c.stroke();
}
function drawGuide(c,l,t,tutorial=false) {
  const {a,b,dir:u,norm:n}=l;
  const point=offset(a,u, (l.to-l.from)*Math.min(1,t%1.95/.99));
  c.save(); c.lineCap='round'; c.lineJoin='round';
  if(tutorial) c.globalAlpha=.81;
  // Each paid hint begins at the grip. Briefly mark the exact two ends,
  // even if the player asks halfway through the idle demonstration.
  if(!tutorial) {
    const pulse=(1+cos(t*6))*.5;
    for(const p of [a,b]){
      oval(c,p.x,p.y,22,22,glow(c,p.x,p.y,22,'#ffd342b0','#ffbd2100'));
      c.beginPath();c.arc(p.x,p.y,12+pulse*4,0,TAU);
      c.strokeStyle='#fff5ad';c.lineWidth=2.8;c.stroke();
    }
  }
  c.setLineDash([7,12]); c.lineDashOffset=-t*38;
  strokeLine(c,a,b,7,'#68345dbc'); strokeLine(c,a,b,4,'#fff');
  c.setLineDash([]);
  path(c,[offset(b,u,8),offset(offset(b,u,-9),n,9),offset(offset(b,u,-9),n,-9)],'#fff','#783556',2.5);
  oval(c,a.x,a.y,8,8,'#92365c');
  oval(c,a.x,a.y,5,5,'#fff');
  c.globalAlpha*=clamp((1.55-t%1.95)*3,0,1);
  oval(c,point.x,point.y,19,19,'#fff8ce7a');
  oval(c,point.x,point.y,10,10,'#fff');
  shine(c,point.x,point.y,19,'#ffdd47');
  c.restore();
}
function strokePreview(c,preview,t) {
  const {l,trial,error,caution}=preview;
  const color=caution?'#f68b22':error?'#ed255e':'#12bd99';
  c.save(); c.lineCap='round';
  c.setLineDash([6,8]); c.lineDashOffset=-t*36;
  strokeLine(c,l.a,l.b,6,color);
  strokeLine(c,l.a,l.b,2.5,'#fff');
  c.setLineDash([]);
  for(const {a,b} of trial.chords){
    strokeLine(c,a,b,17,color+'57');
    strokeLine(c,a,b,7,color);
    strokeLine(c,a,b,3.5,'#ffffed');
    const u=(t*1.65)%1;
    shine(c,a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,11,'#fff');
  }
  oval(c,l.a.x,l.a.y,7,7,color); oval(c,l.a.x,l.a.y,4,4,'#fff');
  const {x,y}=l.b;
  oval(c,x,y,18,18,color+'44'); oval(c,x,y,12,12,'#fff');
  oval(c,x,y,9,9,color); shine(c,x,y,6,'#fff');
  if(error && trial.focus && ['star','thread','empty'].includes(error)){
    const f=trial.focus;
    c.lineWidth=3; c.strokeStyle='#fff';
    c.beginPath(); c.arc(f.x,f.y,22+sin(t*8),0,TAU); c.stroke();
    c.lineWidth=2.5; c.strokeStyle=color; c.stroke();
    oval(c,f.x+16,f.y-17,11,11,color);
    c.fillStyle='#fff'; c.font='900 16px Nunito,sans-serif'; c.textAlign='center';
    c.fillText('!',f.x+16,f.y-11);
  }
  c.restore();
}
function wetShine(c,p,t,poly) {
  if(p.radius<37) return;
  const r=p.radius, u=(t*.45+p.flavor*.08)%1, x=p.x+(u*2-1)*r;
  c.save();
  path(c,poly); c.clip();
  const gloss=linear(c,x-19,p.y,x+16,p.y+18,'#ffffff00','#fff5ca31','#ffffff00');
  c.fillStyle=gloss; c.fillRect(p.x0,p.y0,p.x1-p.x0,p.y1-p.y0);
  for(let i=0;i<6;i++){
    const q=(i*.37+t*.24)%1;
    const a=p.x+r*(i%2?.67:-.67)+sin(t*2+i)*5;
    const b=p.y+r*(.82-1.64*q);
    c.globalAlpha=.68*sin(q*PI);
    const k=2+i%3;
    oval(c,a,b,k,k,'#ffffff88'); oval(c,a-.4*k,b-.4*k,k*.35,k*.35,'#fff');
  }
  c.restore();
}

export function createGame(api) {
  const {zh}=api;
  const level=LEVELS[(api.level-1)%LEVELS.length];
  const target=level.pieces;
  const starPlate=!!level.jellies[0].stars.length;
  const linked=level.jellies.some(p=>p.stars.some(s=>s.twin));
  const chapter=Math.floor((api.level-1)/6)%fabrics.length;
  const history=[],particles=[];
  let pieces=level.jellies.map(j=>({...j,...shape(j.poly)}));
  let allowance=level.cuts, cuts=0, t=0, hints=0, undos=0;
  let start, cursor, preview, hint, aim, angle=PI/2, shift=0;
  let steady=null,rail=null;
  let anim=0, miss=-5, finished=false, endTime=Infinity;
  let balancedAt=-5,feedback, flash, began=0, pressed=false, nextPop=Infinity;
  let closing=null,hintStart=0,extraAt=-10;
  const unlock=api.level%6===0 && api.level<levelCount;
  const bodies=new Map();
  let table, garnish, fruit;
  const baseView={w:480,h:560,s:1,tx:0,ty:0,labelY:524,labelScale:1};
  let view=baseView;
  const cache=new WeakMap();
  const reduced=typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const assistCount=()=>hints+undos+Math.max(0,cuts-level.cuts);
  const hud=()=>{
    const left=allowance-cuts;
    api.gauges?.(pieces.length/target,left/allowance);
    api.hud((zh?'果冻 ':'Pieces ')+pieces.length+'/'+target,
      zh?'余刀 '+left+'/'+allowance:left+(left===1?' cut left':' cuts left'));
  };
  hud();
  function burst(chords){
    for(const {a,b,flavor} of chords) {
      const count=reduced?4:Math.min(23,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)*.11));
      for(let i=0;i<count;i++){
        const v=(i+.5)/count;
        particles.push({x:a.x+(b.x-a.x)*v,y:a.y+(b.y-a.y)*v,
          vx:sin(47*i+11)*147,vy:-130+cos(37*i)*120,
          life:.47+sin(i)*.13, r:3.1+cos(71*i)*1.7,
          color:flavors[flavor][i%3+1], star:i%4===0});
      }
    }
  }
  function clearAim(){
    start=null; cursor=null; preview=null; aim=null; steady=rail=null;
  }
  function resize(w,h) {
    if(!(w>0 && h>0) || !Number.isFinite(w+h) || (w===view.w && h===view.h)) return;
    // Fit the round plate independently of the full-bleed cloth. On short
    // landscape screens, reserve enough height to keep the ribbon legible.
    const label=Math.min(w/365,h/240,clamp(Math.min(w/472,h/532),.78,1.32));
    const s=Math.min(w/472,(h-48*label)/478);
    const tx=w/2-CX*s, ty=(h-48*label)/2-(CY+4)*s;
    view=w===480 && h===560 ? baseView : {w,h,s,tx,ty,labelY:CY+232+22*label/s,labelScale:label/s};
    table=null;
    if(start) clearAim();
  }
  function screenPoint(x,y) {
    return [view.tx+x*view.s,view.ty+y*view.s];
  }
  function inspect(l) {
    const trial=slice(pieces,l);
    const count=trial.next?.length??pieces.length;
    const error=trial.error || (count>target?'over':null);
    const caution=error==='short' || (!error && count<target && cuts+1===allowance);
    const warning={
      short:zh?'从一侧划到另一侧':'Swipe from edge to edge',
      edge:zh?'离边缘再远一点':'Aim closer to the center',
      outside:zh?'瞄准未切好的果冻':'Swipe through the jelly',
      thread:zh?'不要切断双星的糖丝':'Keep the thread intact',
      star:zh?'绕开星星再切':'Avoid the stars',
      empty:zh?'两边都要有星星':'A star on each side',
      over:zh?'会切成 '+count+' 块，目标 '+target:count+' pieces · goal '+target
    }[error];
    const balanced=!starPlate && count===target ?
      (zh?count+' 块 · 均匀度 '+evenness(trial.next)+'%':count+' pieces · '+evenness(trial.next)+'% even') : null;
    const shortfall=target-count;
    const label=warning || balanced || (caution ?
      (zh?'还差 '+shortfall+' 块，调整角度':shortfall+(shortfall===1?' piece':' pieces')+' short · re-aim') :
      (zh?'松手切成 '+count+' / '+target+' 块':'Makes '+count+' of '+target+' pieces'));
    return {l,trial,error,caution,label,count,hue:caution?'warn':error?'bad':'mint'};
  }
  function attempt(l) {
    if(!l || endTime<Infinity || finished) return;
    const result=inspect(l),{trial}=result;
    if(result.error) {
      api.sound('oops'); miss=t;
      feedback={...result,until:t+1.45};
      return;
    }
    history.push({pieces,chords:trial.chords});
    pieces=trial.next.sort((a,b)=>a.y-b.y);
    const speed=clamp((l.to-l.from)/Math.max(.16,t-began)/1200,.32,1.5);
    for(const p of bodies.keys()) if(!pieces.includes(p)) bodies.delete(p);
    for(const p of pieces){
      if(!reduced && trial.chords.includes(p.seam)){
        const push=clamp(p.radius/48,.45,1)*(170+speed*95);
        bodies.set(p,elasticBody(p,push,l.dir));
      }
    }
    hint=null; anim=t; flash=trial.chords;
    feedback=trial.hits>1?{label:zh?'一刀多切 +'+trial.hits:'+'+trial.hits+' pieces',hue:'mint',until:t+.85}:null;
    cuts++; shift=0;
    api.sound('cut'); burst(trial.chords);nextPop=t+.26;
    hud();
    if(pieces.length===target) endTime=t+(unlock?1.95:1.68);
    else if(cuts===allowance) {
      feedback={label:zh?'用完啦 · 撤销或加一刀':'Undo or add a cut',hue:'warn',until:t+2.45};
      endTime=t+2.45;
    }
  }
  function snap(l) {
    if(!l || !hint) return l;
    const near=p=>Math.abs(dot(p,hint.norm)-hint.k)<14;
    return near(l.a) && near(l.b) && l.to-l.from>72 ? hint : l;
  }
  // A stationary pause after crossing pins the angle, leaving one degree of
  // freedom for precise portioning. Pull back along the stroke to unlock it.
  function blade(p){
    if(rail){
      const {l,grip}=rail,delta=at(p.x-grip.x,p.y-grip.y);
      if(dot(delta,l.dir)>-54){
        const d=dot(delta,l.norm);
        return line(offset(l.a,l.norm,d),offset(l.b,l.norm,d));
      }
      rail=null;steady=null;
    }
    if(!steady||Math.hypot(p.x-steady.x,p.y-steady.y)>4)steady={...p,time:t};
    return snap(line(start,p));
  }
  function pointer(type,x,y) {
    if(finished || endTime<Infinity) return;
    if(type==='cancel'){ clearAim(); return; }
    if(!Number.isFinite(x+y)) return;
    x=(x-view.tx)/view.s;
    y=(y-view.ty)/view.s;
    if(type==='down'){
      clearAim();
      closing=null;
      start=cursor=at(x,y); began=t; feedback=null; pressed=false;
      // Re-aiming ends any residual drift so the preview and the touch
      // agree, even on rapid consecutive cuts.
      bodies.clear();
      if(!reduced) for(const p of pieces){
        if(p.radius>=22 && p.stars.length!==1) bodies.set(p,elasticBody(p,0,at(0,0)));
      }
      api.sound('tap');
    } else if(start && type==='move'){
      cursor=at(x,y);
      const l=blade(cursor);
      const wasEven=preview?.balanced;
      preview=l ? inspect(l) : null;
      if(preview&&!starPlate&&!preview.error&&preview.count===target){
        preview.balanced=evenness(preview.trial.next)>=90;
        if(pressed&&preview.balanced&&!wasEven&&t-balancedAt>.48){api.sound('twinkle');balancedAt=t;}
      }
      if(preview && !preview.error && !pressed){api.sound('pop');pressed=true;}
    } else if(start && type==='up'){
      const l=blade(at(x,y));
      clearAim();
      if(l) attempt(l);
      else feedback={label:zh?'按住并划过果冻':'Drag across the jelly',hue:'warn',until:t+1.3};
    }
  }
  function key(key,down){
    if(!down || finished || endTime<Infinity) return;
    if(['Space',' ','Spacebar','Enter'].includes(key)){
      const l=aim||hint||across(angle,shift);
      clearAim(); attempt(snap(l)); return;
    }
    if(key==='ArrowLeft') angle-=PI/12;
    else if(key==='ArrowRight') angle+=PI/12;
    else if(key==='ArrowUp') shift=Math.max(-165,shift-6);
    else if(key==='ArrowDown') shift=Math.min(165,shift+6);
    else return;
    clearAim();
    aim=across(angle,shift);
    preview=inspect(aim);
  }
  function use(i) {
    if(finished || pieces.length===target || start) return false;
    if(i===0){
      if(hint){
        clearAim();hintStart=t;
        return false;
      }
      if(endTime<Infinity) return false;
      const solution=plan(pieces,target,allowance-cuts,{n:2500});
      if(!solution){
        api.toast(zh?'未找到路线，试试撤销或加一刀':'No hint available. Try Undo or Extra cut.');
        return false;
      }
      clearAim(); hint=solution[0]; hintStart=t; hints++;
    } else if(i===1){
      if(!history.length) {api.toast(zh?'还没有切割':'Nothing to undo'); return false;}
      const prior=history.pop();
      pieces=prior.pieces; cuts--; undos++;
      closing={time:t,chords:prior.chords};
      clearAim(); hint=null; anim=t;
      particles.length=0; bodies.clear(); flash=null; nextPop=endTime=Infinity;
    } else if(i===2){
      if(allowance>=level.cuts+3){api.toast(zh?'本关已加满':'Limit of 3 extra cuts per level.');return false;}
      allowance++; endTime=Infinity;extraAt=t;
    } else return false;
    feedback=i===2?{label:zh?'增加一刀':'Extra cut  +1',hue:'mint',until:t+1.1}:null;
    hud(); api.sound(['twinkle','rewind','power'][i]); return true;
  }
  function update(dt) {
    if(finished) return;
    t+=dt;
    if(steady&&!rail&&preview&&!hint&&t-steady.time>=.36&&
        preview.l.to-preview.l.from>110&&!['short','outside'].includes(preview.error)){
      rail={l:preview.l,grip:cursor};api.sound('tile');
    }
    if(closing && t-closing.time>.45) closing=null;
    for(const [p,body] of bodies){
      body.age=cursor?0:body.age+dt;
      if(!cursor && body.age>1.1) {bodies.delete(p);continue;}
      if(p.radius>=22) flex(body,p,dt,cursor,preview?.l);
    }
    if(t>=nextPop){
      api.sound(pieces.length===target?'twinkle':'pop');
      nextPop=Infinity;
    }
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i];
      p.x+=p.vx*dt; p.y+=p.vy*dt;
      p.vy+=550*dt;
      p.life-=dt;
      if(p.life<=0) particles.splice(i,1);
    }
    if(t>=endTime){
      finished=true;
      if(pieces.length===target) {
        const assist=assistCount();
        const precision=starPlate?100:evenness(pieces);
        api.win(100*target+40*Math.max(0,level.cuts-cuts)+Math.max(0,precision-assist*20),Math.max(1,3-assist));
      } else api.lose(zh?'刀数用完了，试试一刀切多块':'Out of cuts! Try splitting several pieces in one swipe.');
    }
  }
  function draw(c) {
    const {w,h,s,tx,ty}=view;
    if(!table){
      const density=Math.min(2,4096/w,4096/h,Math.sqrt(3500000/(w*h)));
      table=surface(w,h,ctx=>picnic(ctx,chapter,view),density);
    }
    c.save();
    c.drawImage(table,0,0,w,h);
    c.translate(tx,ty); c.scale(s,s);
    const age=t-anim;
    const excited=pieces.length===target;
    const shake=reduced?0:4*sin((t-miss)*57)*Math.exp(-(t-miss)*9);
    for(const p of pieces) {
      const body=bodies.get(p);
      const ageOfCut=body?.age??2;
      const idle=reduced||cursor?0:.014*sin(t*3+p.y*.035);
      // Damped normal momentum and a smaller tangential kick follow the swipe.
      const momentum=body?.impulse||0;
      const rebound=momentum/13*Math.exp(-ageOfCut*4.3)*sin(ageOfCut*13);
      const drift=momentum*.045*Math.exp(-ageOfCut*3.6)*sin(ageOfCut*8);
      const wobble=.00047*momentum*Math.exp(-ageOfCut*4.4)*sin(ageOfCut*21);
      const separation=p.split ? 1-Math.min(.11,3/p.radius) : 1;
      const outward=p.split ? (p.stars.length?1.6:3.8) : 0;
      const dx=(p.normal?.x??0)*(Math.max(-outward,rebound)+outward)+(body?.dir.x??0)*drift;
      const dy=(p.normal?.y??0)*(Math.max(-outward,rebound)+outward)+(body?.dir.y??0)*drift;
      const hop=excited && !reduced ? -Math.abs(sin(age*8))*14*Math.exp(-age*1.85) : 0;
      c.save();
      c.translate(p.x+dx+shake,p.y+dy+hop);
      c.rotate((p.normal?.x??0)*wobble*.64);
      const jiggle=idle+wobble;
      c.scale(separation*(1-jiggle),separation*(1+jiggle)); c.translate(-p.x,-p.y);
      const active=body && p.radius>=22 && ageOfCut<.74;
      if(api.level===1 && !fruit) fruit=strawberryCore();
      if(active) paintJelly(c,p,body.skin,chapter,fruit);
      else {
        let image=cache.get(p);
        if(!image){image=prepareJelly(p,chapter,fruit);cache.set(p,image);}
        c.drawImage(image,p.x0-22,p.y0-22,image.width/2,image.height/2);
      }
      if(!reduced && !cursor) wetShine(c,p,t,active?body.skin:p.poly);
      if(api.level===1 && !p.split) {
        if(!garnish) garnish=surface(120,100,ctx=>{
          oval(ctx,60,67,58,24,glow(ctx,60,60,49,'#8f002888','#8f002800'));
          ctx.shadowOffsetY=4; ctx.shadowBlur=8; ctx.shadowColor='#970f3460';
          leaf(ctx,85,48,28,1.08); leaf(ctx,29,52,24,-1.17);
          berry(ctx,57,47,1.15,.23); blossom(ctx,87,67,13);
        });
        c.drawImage(garnish,p.x-63,p.y-165,120,100);
      }
      drawEyes(c,p,t,(excited&&age<.75)||age<.30,cursor);
      for (const s of p.stars) drawServing(c,s,t*3+s.x,p.stars.length===1);
      if(!reduced && !p.split && p.radius>55){
        shine(c,p.x+p.radius*.68,p.y-p.radius*.47,5.4+3.7*sin(t*4+p.x),'#fffcec');
      }
      c.restore();
    }
    const instruction = linked ? (zh?'每块一星，双星算一颗':'Linked pairs count as one') :
      starPlate ? (zh?'每块果冻留一颗星':'One star per piece') :
      api.level===1 ? (zh?'划过果冻，切成两块':'Swipe to make 2 pieces') :
      (zh?'切成 '+target+' 块果冻':'Make '+target+' pieces');
    if(flash && age<.32 && !reduced){
      c.save(); c.globalAlpha=1-age/.32; c.lineCap='round';
      for(const {a,b} of flash){
        strokeLine(c,a,b,13,'#fff8b696'); strokeLine(c,a,b,4,'#ffffea');
        const u=clamp(age/.17,0,1);
        shine(c,a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,19,'#fff');
      }
      c.restore();
    }
    if(closing && !preview && !hint){
      // Shrink exactly the cut that was undone, including multi-slice chords.
      // The restored shapes are already interactive underneath the seam.
      const p=(t-closing.time)/.45;
      const q=reduced?0:.5*(1-(1-p)**3);
      c.save();c.lineCap='round';c.globalAlpha=1-p**3;
      for(const {a,b} of closing.chords){
        const u=at(a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q);
        const v=at(b.x+(a.x-b.x)*q,b.y+(a.y-b.y)*q);
        strokeLine(c,u,v,9*(1-p),'#79264a77');
        strokeLine(c,u,v,3*(1-p),'#d4fff1');
        for(const end of [u,v])shine(c,end.x,end.y,9+6*sin(PI*p),'#fff7bb');
      }
      c.restore();
    }
    const notice=preview || (feedback?.until>t?feedback:null);
    const success=unlock && age>.6 ?
      (zh?'解锁 · '+finishes[chapter+1][1]:finishes[chapter+1][0]+' unlocked!') :
      (!starPlate && age>.68
        ? (zh?'均匀度 '+evenness(pieces)+'%':evenness(pieces)+'% even')
        : (zh?'切分成功！':'Sweet!'));
    ribbon(c,view,excited?success:(notice?.label??instruction),excited?'mint':notice?.hue);
    if(excited && !reduced){
      for(let i=0;i<12;i++){
        const a=TAU*i/12+age*.31, r=172+9*sin(age*3+i*3);
        const x=CX+r*cos(a), y=CY+r*sin(a);
        const size=3+8*sin(i*3+age*5)**2;
        shine(c,x,y,size,'#ffbf28'); shine(c,x,y,size*.6,'#fffef2');
      }
    }
    if(!reduced && !cursor && t-extraAt<.68){
      // Follow the rim towards the cut counter, leaving the centre unobscured.
      const p=(t-extraAt)/.68;
      for(let i=0;i<8;i++){
        const u=p-i*.032;
        if(u<0)break;
        const a=1.07-u*2.19;
        c.save();c.globalAlpha=Math.min(1,6*(1-p));
        shine(c,CX+204*cos(a),CY+204*sin(a),15-i*1.5,i?'#ffdc6d':'#fff');
        c.restore();
      }
    }
    if(hint && !aim && !preview) drawGuide(c,hint,reduced ? .65 : t-hintStart);
    else if(api.level===1 && !cuts && !cursor && !aim && !notice && t>.9 && !reduced && (t-.9)%4.2<1.8) {
      drawGuide(c,line(at(77,364),at(395,306)),t-.9,true);
    }
    if(rail&&preview){
      const {a,b,norm}=preview.l;
      c.save();c.lineCap='round';c.lineJoin='round';
      for(const p of [a,b]){
        // Keep one handle in view when a finger finishes outside the plate.
        const mid=at((a.x+b.x)*.5,(a.y+b.y)*.5);
        const d=Math.hypot(p.x-mid.x,p.y-mid.y),u=Math.min(1,138/d);
        const grip=at(mid.x+(p.x-mid.x)*u,mid.y+(p.y-mid.y)*u);
        c.save();c.translate(grip.x,grip.y);c.rotate(Math.atan2(norm.y,norm.x));
        oval(c,0,0,26,12,'#0b4e59e6');oval(c,0,0,8,8,'#ffd765');
        for(const sign of [1,-1]){
          c.beginPath();c.moveTo(sign*14,-5);c.lineTo(sign*20,0);c.lineTo(sign*14,5);
          c.strokeStyle='#fffbe5';c.lineWidth=3;c.stroke();
        }
        c.restore();
      }
      c.restore();
    }
    if(preview) strokePreview(c,preview,t);
    else if(cursor) oval(c,cursor.x,cursor.y,9,9,'#ffffffca');
    else if(feedback?.error && t-miss<.44){
      c.save(); c.globalAlpha=1-(t-miss)/.44; strokePreview(c,feedback,t); c.restore();
    }
    if(!starPlate){
      if(preview&&!preview.error)serveGuide(c,preview.trial.next,1);
      else if(!preview&&!cursor&&pieces.length>1&&!closing&&age>.28&&age<1.4){
        serveGuide(c,pieces,reduced?1:clamp(Math.min(age-.28,1.4-age)*6,0,1));
      }
    }
    // A short wet glint follows the direction of each droplet as the cut springs open.
    for(const p of particles){
      if(!reduced&&p.life>.28){
        c.save();c.globalAlpha=.43;c.strokeStyle=p.star?'#fffbd2':p.color;c.lineWidth=p.r;
        c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.043,p.y-p.vy*.043);c.stroke();c.restore();
      }
      c.globalAlpha=clamp(p.life*3,0,1);
      if(p.star) shine(c,p.x,p.y,p.r*2.8,'#ffea57');
      else {
        oval(c,p.x,p.y,p.r,p.r*1.3,p.color,p.life*12);
        oval(c,p.x-.3*p.r,p.y-.5*p.r,p.r*.4,p.r*.3,'#fffded');
      }
    }
    c.restore();
  }
  function state(){
    const pt=p=>({x:+p.x.toFixed(2),y:+p.y.toFixed(2)});
    const segment=l=>l?{from:pt(l.a),to:pt(l.b)}:null;
    return {level:api.level,goal:target,remaining:allowance-cuts,cuts,
      portions:starPlate?null:portions(pieces),evenness:evenness(pieces),assist:assistCount(),
      status:pieces.length===target?'won':allowance===cuts?'out-of-cuts':'playing',
      rule:linked?'one per piece, linked stars count as one':starPlate?'one star per piece':'exact piece count',
      pieces:pieces.map(p=>({...pt(p),flavor:p.flavor,bounds:[p.x0,p.y0,p.x1,p.y1].map(Math.round),
        stars:p.stars.map(s=>s.twin ? {...pt(s),twin:pt(s.twin)} : pt(s)),locked:p.stars.length===1})),
      finish:finishes[chapter][zh?1:0],
      preview:preview?{parallel:!!rail,error:preview.error,pieces:preview.count,portions:starPlate||preview.error?null:portions(preview.trial.next),message:preview.label}:null,
      hint:segment(hint),aim:segment(preview?.l),cutCount:preview?.trial.hits??0};
  }
  const boostState=()=>[hint?true:0,0,0];
  return {draw,update,pointer,key,use,state,resize,screenPoint,boostState};
}
