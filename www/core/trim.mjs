// Small world-specific illustrations. Draw one edge per page and reflect the
// same symbol at the other end. No full-screen texture or extra image requests.
const gem=(x,y,scale,angle,color,mid,shadow)=>`
  <g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    <path d="M0-67 18-42 14-5 0 0-15-8-17-44Z" fill="${shadow}" stroke="#302566" stroke-width="2"/>
    <path d="M0-67 18-42 5-35-17-44Z" fill="${color}"/>
    <path d="M0-67 5-35-17-44Z" fill="#fff" opacity=".73"/>
    <path d="M-17-44 5-35 0 0-15-8Z" fill="${mid}"/>
    <path d="M18-42 5-35 0 0Z" fill="${color}" opacity=".48"/>
    <path d="M-16-44 5-35 17-42M0-65 5-35 1-9" stroke="#fff" stroke-width="1.8" opacity=".8" fill="none"/>
    <path d="M-14-40-6-36-9-13Z" fill="#fff" opacity=".42"/>
  </g>`;
const crystal=(x,y,s,a,blue=false)=>blue?gem(x,y,s,a,'#67feff','#16bfe2','#1263bc'):gem(x,y,s,a,'#f0a3ff','#9c65ff','#7130ce');
const glint=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0-10 Q1-1 8 0 Q1 1 0 10 Q-1 1-8 0 Q-1-1 0-10" fill="#fffbd1"/>`;
const leaf=(x,y,r,k=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">
 <path d="M0 1Q-24-11 0-54Q20-9 0 1" fill="url(#sprig)" stroke="#115636" stroke-width="1.2"/>
 <path d="M0 0Q-5-24 0-54Q-17-17 0 0" fill="#e3fe66" opacity=".47"/>
 <path d="M-2-1Q-5-18 0-45" fill="none" stroke="#c7ef68" stroke-width="1.2"/></g>`;
const flower=(x,y,k,pink=false)=>`
 <g transform="translate(${x} ${y}) scale(${k})">
 ${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" d="M0 1C-31-26-2-36 0-28C5-36 31-26 0 1" fill="url(#${pink?'petal':'cream'})" stroke="${pink?'#cc487d':'#f5ba8a'}" stroke-width="1.4"/>`).join('')}
 <circle r="9" fill="url(#gold)" stroke="#f29a26" stroke-width="1.5"/>
 <ellipse cx="-2" cy="-4" rx="4.5" ry="2" fill="#fffcc2"/></g>`;
function strawberry(x,y,k,a){
  const seeds=[[-18,-11],[-7,-15],[5,-12],[15,-7],[-13,0],[-1,-2],[11,4],[-9,11],[3,14],[-2,23]];
  return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">
    <path d="M0-24C29-32 36-10 19 16Q0 46-17 20C-38-11-24-31 0-24" stroke="#9f1742" stroke-width="3" fill="url(#fruit)"/>
    <path d="M-19-13Q-20-23-3-21" fill="none" stroke="#ffb398" stroke-width="5" stroke-linecap="round"/>
    ${seeds.map(([u,v])=>`<ellipse cx="${u}" cy="${v}" rx="1.7" ry="2.8" stroke="#ca2943" stroke-width="1.2" fill="#ffeb8c"/>`).join('')}
    ${leaf(0,-22,-104,.5)}${leaf(0,-22,82,.44)}${leaf(0,-22,-18,.34)}${leaf(0,-22,145,.29)}
  </g>`;
}
const border={
  ...Object.fromEntries(['prism','velvet','puffin','glowcap','sunbay','wild','hoard','ping','padel','slice','stunt','tide','stamp','fishing','shuttle','idol','moto'].map(id=>[id,()=>`
    <path d="M-2 38Q127 144 235 40M-2 53Q127 150 265 61" stroke="#ffeba0" fill="none" stroke-width="2" opacity=".5"/>
    ${leaf(15,99,-8,1.5)}${leaf(85,119,48,1.4)}
    <use href="#i-${id}" x="10" y="22" width="91" height="91" transform="rotate(-15 55 66)"/>
    ${glint(100,34,1.1)}${glint(147,69,.84)}${glint(194,36,.63)}${glint(8,28,.77)}`])),

  defense:()=>`
    <g fill="none" stroke="#aea3fa" opacity=".45">
      <path d="M2 5Q113 145 294 48M0 21 61 35 129 10 203 58 258 46"/>
      <circle r="81" cy="126" cx="36"/><circle r="87" cy="126" cx="36"/>
    </g>
    <g fill="#ffefa5"><circle cx="61" cy="35" r="2"/><circle cx="203" cy="58" r="2.4"/><circle cx="258" cy="46" r="1.8"/></g>
    ${crystal(26,109,1.22,-16)}${crystal(49,110,1.05,16,true)}${crystal(66,119,.86,44)}
    ${crystal(13,129,.86,22,true)}${crystal(42,122,.68,-11)}
    ${crystal(95,115,.5,33,true)}${crystal(88,118,.42,-3)}
    ${glint(48,65,1.1)}${glint(129,10,.67)}${glint(171,80,.58)}${glint(26,30,.54)}${glint(89,61,.4)}`,
  mahjong:()=>`
    <path d="M-4 100 Q75 26 197 65 Q121 36 67 63" fill="#67b171" opacity=".78"/>
    ${leaf(36,92,23,1.65)}${leaf(55,95,47,1.45)}${leaf(13,87,-7,1.83)}${leaf(52,111,81,1.55)}
    ${leaf(95,63,43,.84)}${leaf(121,57,109,1.1)}${leaf(136,56,68,.86)}${leaf(163,60,102,.83)}
    ${flower(43,82,1.05,true)}${flower(75,97,.69,true)}${flower(14,107,.62)}
    ${glint(135,79,.47)}${glint(210,46,.66)}${glint(29,40,.79)}`,
  jelly:()=>`
    <path d="M-8 67C33-31 110 117 170 58Q190 37 174 38C157 41 204 102 258 38" stroke="#ffcd99" stroke-dasharray="5 4" stroke-width="2" opacity=".7" fill="none"/>
    ${leaf(68,91,58,1.31)}${leaf(34,79,-33,1.6)}${leaf(108,116,38,1.1)}
    ${strawberry(42,78,1.32,25)}${strawberry(112,99,.7,14)}
    ${flower(76,88,.86)}${flower(13,43,.53)}${flower(148,79,.36)}
    ${glint(92,31,.85)}${glint(203,43,.6)}${glint(126,62,.5)}`
};
export function edge(id){
  const art='<svg class="scenery" aria-hidden="true" viewBox="0 0 300 110"><use href="#world-art"/></svg>';
  return `<svg class="sprite" aria-hidden="true"><defs><symbol id="world-art" viewBox="0 0 300 110">${border[id]()}</symbol></defs></svg>${art}${art}`;
}
