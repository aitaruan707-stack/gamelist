// The same illustrations and quantities are used in the dock, shop, chest and payout.
import {tour} from './tour.mjs';
import {icon} from './icons.mjs';

export const loadouts={
  ...Object.fromEntries(Object.entries(tour).map(([id,t])=>[id,t.items])),
  jelly:[['hint','Show the next cut.'],['undo','Rejoin the last cut.'],['slice','Add one more cut.']],
  mahjong:[['hint','Light up a pair for 6s.'],['undo','Restore the last pair.'],['shuffle','Deal a solvable layout.']],
  defense:[['flash','Hit every shadow.'],['heal','Restore up to 40 HP.'],['freeze','Stop shadows for 5s.']],
  prism:[['hint','Preview a winning move.'],['undo','Rewind the last launch.'],['pocket','Add a slot, up to 6.']],
  velvet:[['aim','Line up a clear pot.'],['undo','Replay your last shot.'],['guide','See the ball paths.']],
  puffin:[['puffin','Call 4 more birds.'],['shield','Block one loss.'],['clock','Slow flight for 7s.']],
  glowcap:[['heal','Restore up to 40 light.'],['freeze','Freeze wisps for 6s.'],['flash','Clear nearby wisps.']],
  sunbay:[['rush','Double arrivals for 10s.'],['bonus','Double fares for 10s.'],['pass','Collect every queue.']]
};

const stamp=(name,x=0,y=0,w=64)=>`<use href="#i-${name}" x="${x}" y="${y}" width="${w}" height="${w}"/>`;
const mirrored=d=>d+'<g transform="translate(64) scale(-1 1)">'+d+'</g>';
const wings=mirrored('<path d="M26 25Q13 24 2 14Q0 27 9 31L4 31Q7 39 14 39L10 41Q14 48 24 45" stroke="#32538c" stroke-width="2.6" fill="url(#white)"/><path d="M10 26L21 32M12 35L22 38" stroke="#70c6fe" stroke-width="2.4"/>');
const sprout=mirrored('<path d="M33 55Q12 62 2 40Q26 35 33 55Z" fill="url(#sprig)" stroke="#1d6932" stroke-width="2.5"/><path d="M26 53L10 44" stroke="#dcff76" stroke-width="2.4"/>');
const glint=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0-9Q1-1 8 0Q1 1 0 9Q-2 1-8 0Q-1-1 0-9" fill="#fff" stroke="#ffce3e" stroke-width="1.55"/>`;
const gem='<path d="M32 9L53 23 32 54 11 23Z" fill="url(#blue)" stroke="#12347b" stroke-width="3"/><path d="M32 11 39 24 32 50 24 24Z" fill="#c0fbff"/><path d="M15 23L32 12 24 24Z" fill="white"/><path d="M25 25H40L32 47Z" fill="#27e1ff"/>';
const tile='<rect x="14" y="5" width="36" height="54" rx="8" fill="#18c584" stroke="#085555" stroke-width="3"/><rect x="14" y="3" width="36" height="49" rx="8" fill="url(#cream)" stroke="#085555" stroke-width="2.5"/><path d="M23 9H35" stroke="white" stroke-width="4"/>';
const ball='<circle cx="32" cy="32" r="26" fill="url(#white)" stroke="#162c4c" stroke-width="3"/><path d="M15 22Q23 10 33 13" stroke="#fff" stroke-width="6"/>';
const ring='<ellipse cx="32" cy="38" rx="29" ry="14" fill="none" stroke="#693bce" stroke-width="7"/><ellipse cx="32" cy="36" rx="29" ry="14" fill="none" stroke="#ffceff" stroke-width="3"/>';
const group=(t,art)=>`<g transform="${t}">${art}</g>`;
export const chestNames={
  ...Object.fromEntries(Object.entries(tour).map(([id,t])=>[id,t.chest])),
  jelly:'Berry chest',mahjong:'Jade chest',defense:'Crystal chest',prism:'Reef treasure',
  velvet:'Club treasure',puffin:'Lagoon loot',glowcap:'Moonlit chest',sunbay:'Sunbay stash'
};
const illustrations={
  jelly:()=>[
    stamp('hint',-1,0,62)+glint(51,42,.94),
    stamp('jelly',19,24,43)+stamp('undo',0,0,53),
    stamp('slice')+'<path d="M2 45L59 34" stroke="#fffad6" stroke-width="3"/>'+glint(9,44,1.1)
  ],
  mahjong:()=>[
    group('rotate(-17 27 40)',tile+'<path d="M29 16V37M23 21L36 18M23 33L36 30" stroke="#109766" stroke-width="4"/>')+group('translate(15 15) scale(.76)',stamp('hint')),
    group('translate(21 17) rotate(16 20 20) scale(.72)',tile)+stamp('undo',-1,-2,54),
    group('rotate(-21 32 37) translate(-7 1)',tile)+group('rotate(15 31 35) translate(8 0)',tile)+stamp('shuffle',5,6,53)
  ],
  defense:()=>[
    stamp('flash')+glint(11,18,1.2),
    stamp('heal',0,1,61)+glint(50,12,.96),
    stamp('freeze')+glint(50,13,.87)
  ],
  prism:()=>[
    group('translate(20 15) scale(.83)',stamp('prism'))+stamp('hint',-1,0,49),
    group('translate(20 16) scale(.82)',gem)+stamp('undo',0,-1,53),
    stamp('pocket')+glint(14,11,1)
  ],
  velvet:()=>[
    stamp('aim')+glint(11,43,.8),
    stamp('velvet',18,19,45)+stamp('undo',-1,-1,55),
    '<path d="M12 46L35 14 58 43" stroke="#152553" stroke-width="8"/><path d="M12 46L35 14 58 43" stroke="#ffea66" stroke-width="4" stroke-dasharray="3 6"/>'+group('translate(-1 32) scale(.49)',ball)+stamp('velvet',17,-2,37)+glint(54,45,.8)
  ],
  puffin:()=>[
    stamp('puffin',-3,1,35)+stamp('puffin',31,1,35)+stamp('puffin',6,11,53),
    wings+stamp('shield',6,3,52)+glint(46,14,.94),
    wings+stamp('clock',9,7,46)+'<path d="M27 3H37" stroke="#784426" stroke-width="6"/><path d="M27 2H37" stroke="#ffe177" stroke-width="3"/>'
  ],
  glowcap:()=>[
    sprout+stamp('heal',5,2,54)+glint(50,9,.88),
    ring+stamp('freeze',3,0,58),
    ring+stamp('star',6,0,52)+glint(8,14,.8)+glint(51,11,1)
  ],
  sunbay:()=>[
    '<path d="M1 20H25M5 32H28M1 44H25" stroke="white" stroke-width="5"/>'+stamp('rush',6,0,57),
    stamp('coin',0,-1,50)+stamp('bonus',11,11,52)+glint(13,9,.91),
    group('rotate(-14 32 32)',stamp('pass')+'<path d="M10 20V42 M54 20V42" stroke="#cdfffa" stroke-width="2.3" stroke-dasharray="2 5"/>')+glint(48,10,1.1)
  ]
};

export function boosterSymbols(id){
  const images=illustrations[id]?.()||loadouts[id].map(([key],i)=>stamp(key,2,2,60)+glint(48-i*17,10,.9));
  return '<svg class="sprite" aria-hidden="true"><defs>'+loadouts[id].map(([key],i)=>
    '<symbol id="tool-'+key+'" viewBox="0 0 64 64">'+images[i]+'</symbol>').join('')+'</defs></svg>';
}
export function boosterIcon(key){
  if(key==='coin')return icon('coin');
  return '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="none" stroke-linejoin="round" stroke-linecap="round" class="icon i-'+key+'"><use href="#tool-'+key+'"/></svg>';
}
export const treasure='<img class="treasure" src="./assets/treasure.webp" alt="" draggable="false">';

// Sample only the three activation flags, independently of the renderer's frame rate.
export function updateDock(buttons,states){
  states?.forEach((state,i)=>{
    const el=buttons[i],timed=Array.isArray(state);
    const value=timed?Math.ceil(state[0])+'s':state?'✓':'';
    const badge=el.querySelector('.duration');
    if(badge.textContent!==value){
      badge.textContent=value;
      el.classList.toggle('active',!!value);
    }
    if(timed)el.style.setProperty('--left-time',Math.max(0,Math.min(1,state[0]/state[1])));
  });
}
// Each booster shares a kind of movement with related tools. Its three notes
// are relative to the title's own music, including when music is muted.
const accents={
  focus:{hint:[0,7,12],aim:[5,7,12],guide:[7,5,12],wide:[0,2,7],lure:[12,7,9],balance:[2,5,7]},
  orbit:{undo:[12,7,0],shuffle:[12,2,7],clock:[7,12,7],portal:[9,5,0],spin:[0,12,7],magnet:[12,5,7],freeze:[12,14,7]},
  bloom:{heal:[0,4,9],shield:[0,5,7],net:[7,9,12],pocket:[0,7,9],bonus:[7,12,16],paw:[5,4,7],puffin:[2,7,14],sparkle:[12,16,19]},
  streak:{rush:[0,5,12],turbo:[0,9,12],roar:[-12,0,7],blaze:[-5,5,12],flash:[7,14,19],split:[12,0,12],slice:[5,9,14],pass:[4,7,12],gale:[0,2,12]}
};
export function boosterAccent(item){
  for(const [kind,items] of Object.entries(accents))if(items[item])return {kind,notes:items[item]};
}
export function pressBooster(button,used){
  if(!button||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const cap=button.firstElementChild;
  if(!used){
    cap.animate([0,-4,3,-2,0].map(x=>({translate:x+'px'})),{duration:219});return;
  }
  const {kind}=boosterAccent(button.dataset.item);
  const spin=kind==='orbit',lift=kind==='bloom',focus=kind==='focus';
  const glyph=cap.querySelector('.icon');
  glyph.animate(spin?[{rotate:'-110deg',scale:'.7'},{rotate:'12deg',scale:'1.1'},{rotate:'0deg'}]:
    [{scale:'.84'},{translate:lift?'0 -9px':focus?'0 -3px':'4px -7px',scale:'1.14'},{translate:'0 0'}],{duration:370});
  const ring=document.createElement('i');
  ring.className='tool-wave '+kind;ring.setAttribute('aria-hidden','true');cap.append(ring);
  const halo=ring.animate([{scale:focus?'1.54':'.64',opacity:0},{opacity:1,offset:.28},{scale:focus?'.83':'1.7',rotate:spin?'-150deg':'0deg',opacity:0}],{duration:485});
  halo.onfinish=()=>ring.remove();
  cap.animate([{scale:'.84'},{scale:'1.13',filter:'brightness(1.42)'},{scale:'1'}],{duration:320});
  for(let i=0;i<9;i++){
    const sparkle=document.createElement('i');
    sparkle.className='tool-glint';sparkle.setAttribute('aria-hidden','true');
    cap.append(sparkle);
    if(i%2)sparkle.style.background='var(--highlight)';
    const a=i*2.4,x=Math.cos(a)*(lift?23:38),y=lift?-45-i*3:Math.sin(a)*26-24;
    if(kind==='streak')sparkle.classList.add('tool-streak');
    const anim=sparkle.animate([{transform:'scale(.3)'},{transform:'translate('+x*.65+'px,'+y*.6+'px) rotate(72deg) scale(1.1)',offset:.48},
      {transform:'translate('+x+'px,'+y+'px) rotate(169deg) scale(0)'}],{duration:380+i*16,fill:'both',delay:i*9});
    anim.onfinish=()=>sparkle.remove();
  }
}

// A hold shows the same one-line effect as the shop. Suppress only its synthetic click.
export function installPreviews(root,live){
  let pending,held,clear,hide;
  function reset(){
    clearTimeout(clear);
    clearTimeout(hide);
    held?.classList.remove('explaining');
    pending=held=null;
  }
  root.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    reset();
    const button=e.target.closest('.boost[data-item]');
    if(!button||!live()||e.button!==0)return;
    pending=e.pointerId;
    clear=setTimeout(()=>{
      if(!live()||!button.isConnected)return;
      held=button;
      held.classList.add('explaining');
    },410);
  });
  window.addEventListener('pointerup',e=>{
    if(e.pointerId!==pending)return;
    clearTimeout(clear);
    if(held)hide=setTimeout(reset,1150);
  });
  window.addEventListener('pointercancel',e=>{if(e.pointerId===pending)reset();});
  window.addEventListener('blur',reset);
  root.addEventListener('contextmenu',e=>{if(e.target.closest('.boost[data-item]'))e.preventDefault();});
  root.addEventListener('click',e=>{
    if(e.detail&&held?.contains(e.target)){e.preventDefault();e.stopPropagation();}
  },true);
}
