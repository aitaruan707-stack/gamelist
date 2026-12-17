import {tourArt} from './tour-art.mjs';
// Each icon has a 64 px artboard. Shared paints are defined once in the document.
const paints = {
  sprig:['#d6f576','#79bc48','#197f45'], petal:['#fff9f0','#ffafca','#f85284'],
  cream:['#fff','#fffeeb','#ffce95'],fruit:['#ff905c','#fd2c55','#ab0c53'],
  honey:['#fffa8d','#ffc108','#ed7411'],sapphire:['#aeffff','#21beff','#2561ed'],
  chestred:['#ff8670','#ef3656','#9c185a'],metal:['#ffffde','#ffdc54','#ff8a1c'],
  aqua:['#b4fcff','#62e1ff','#0888e8'],amethyst:['#ffd8ff','#d97bff','#7330d7'],
  gold:['#ffffaa','#ffdb26','#ff9209'], amber:['#ffbf16','#ff8300','#e64a07'],
  lemon:['#fffec1','#ffff59','#ffb004'], blue:['#9fffff','#24caff','#1b65df'],
  sea:['#64ffea','#11ddb9','#0985ad'], violet:['#fec4ff','#bd60ff','#7031e9'],
  berry:['#ffa590','#ff4c54','#c9124b'], pink:['#ffdbf2','#ff71be','#f82994'],
  white:['#ffffff','#f6feff','#9cddff'], wood:['#feb547','#e8751c','#993417'],
};
const star='M32 3 Q35 3 38 10 L44 21 57 23 Q66 24 59 32 L50 42 52 55 Q53 63 45 59 L32 52 19 59 Q10 63 12 54 L14 42 5 32 Q-2 24 7 23 L20 21 26 9 Q29 3 32 3Z';
const icons={
  ...tourArt,
  prism:'<g stroke="#195399" stroke-width="2.5"><path fill="url(#gold)" d="M31 3 58 15 62 40 36 61 6 47 4 19Z"/><path fill="url(#pink)" d="M31 3 58 15 32 33 4 19Z"/><path fill="url(#aqua)" d="M4 19 32 33 36 61 6 47Z"/><path d="M16 18 31 10" stroke="white" stroke-width="4"/></g>',
  pocket:'<g stroke="#423675" stroke-width="3"><rect x="6" y="14" width="52" height="43" rx="11" fill="url(#violet)"/><rect x="7" y="9" width="50" height="18" rx="7" fill="url(#pink)"/><path d="M32 25V47M21 36H43" stroke="white" stroke-width="7"/></g>',
  velvet:'<g stroke="#edb95d" stroke-width="2.5"><circle fill="#16243d" cx="32" cy="32" r="29"/><circle fill="white" cx="35" cy="34" r="17" stroke="none"/><path d="M13 20 21 13" stroke="#a5cbed" stroke-width="5"/><text fill="#101b32" stroke="none" font-family="Lilita" font-size="27" x="35" y="44" text-anchor="middle">8</text></g>',
  aim:'<g stroke="#73345e" stroke-width="2.5"><circle fill="url(#berry)" cx="29" cy="35" r="26"/><circle fill="none" stroke="white" stroke-width="6" cx="29" cy="35" r="16"/><path fill="url(#gold)" d="M29 35 38 17 52 2 52 12 62 13 48 27Z"/></g>',
  guide:'<g stroke="#18386c" stroke-width="2.5"><path d="M6 46 46 6 58 18 18 58Z" fill="url(#gold)"/><path d="M33 20 40 27M24 29 29 34M16 37 23 44"/><circle cx="43" cy="42" r="15" fill="url(#white)"/></g>',
  puffin:'<g stroke="#152f58" stroke-width="2.5"><circle cx="32" cy="33" r="28" fill="#24375a"/><ellipse cx="32" cy="38" rx="23" ry="20" fill="url(#white)"/><path d="M22 32V35M42 32V35" stroke-width="5"/><path fill="url(#amber)" d="M22 42Q32 31 42 42L32 51Z"/><path d="M6 22Q30 10 58 22L56 12Q32-4 8 12Z" fill="url(#berry)"/></g>',
  shield:'<g stroke="#145495" stroke-width="2.5"><path fill="url(#gold)" d="M32 3 59 13Q61 48 32 61Q3 48 5 13Z"/><path fill="url(#blue)" d="M32 10 52 18Q53 42 32 53Q11 42 12 18Z"/><path fill="white" stroke="none" d="M31 16 36 28 46 31 36 35 31 46 27 35 17 31 27 28Z"/></g>',
  glowcap:'<g stroke="#65265d" stroke-width="2.5"><rect x="17" y="24" width="30" height="36" rx="13" fill="url(#cream)"/><path fill="url(#amber)" d="M3 32C5-4 57-9 61 32Q56 43 32 39Q8 43 3 32Z"/><path d="M26 46V49M38 46V49" stroke-width="4"/><path d="M20 21 23 18M42 25 44 26" stroke="#fffaca" stroke-width="8"/></g>',
  sunbay:'<g stroke="#84342f" stroke-width="2.5"><path fill="url(#berry)" d="M6 32 15 12Q18 6 46 10L58 32V54H6Z"/><path fill="url(#aqua)" d="M19 15H45L51 29H13Z"/><rect fill="url(#amber)" x="3" y="31" width="58" height="22" rx="8"/><path d="M13 41H17M47 41H51" stroke="#ffffae" stroke-width="7"/><path d="M24 45H40M11 54V58M53 54V58" stroke-width="6"/></g>',
  rush:'<path d="M5 15 21 32 5 49H22L38 32 22 15ZM29 15 45 32 29 49H46L62 32 46 15Z" stroke="#81481f" stroke-width="3" fill="url(#gold)"/>',
  bonus:'<g stroke="#8c4615" stroke-width="3"><circle cx="32" cy="32" r="28" fill="url(#gold)"/><text font-size="31" font-family="Lilita" x="32" y="43" text-anchor="middle" fill="#823218" stroke="none">×2</text></g>',
  pass:'<g stroke="#143867" stroke-width="3"><rect x="4" y="11" width="56" height="42" rx="9" fill="url(#sea)"/><path d="M16 32 27 42 47 22" stroke="white" stroke-width="8"/></g>',

  home:'<path stroke="none" fill="currentColor" d="M4 27 28 6Q32 2 36 6L60 27Q64 31 60 35Q57 38 53 35V53Q53 59 47 59H39V39H25V59H17Q11 59 11 53V35Q7 38 4 35Q0 31 4 27Z"/>',
  down:'<path d="M9 21 32 43 55 21" stroke-width="9"/>',
  restart:'<path d="M11 29A22 22 0 1 1 14 46 M10 10L10 29H28" stroke-width="8"/>',
  flash:`<g stroke-linejoin="round">
    <path d="M24 5 8 36 28 36 21 60 57 23 35 23 48 5Z" fill="#d56310" stroke="#813a1c" stroke-width="5"/>
    <path d="M23 3 7 34 27 34 21 57 55 21 34 21 46 3Z" fill="url(#gold)" stroke="#ffbe1c" stroke-width="2"/>
    <path d="M24 4 11 31 27 30 20 33 8 33Z M25 5 44 5 39 11 22 12Z" fill="#fff779" stroke="none"/>
    <path d="M41 7H26L17 24M35 24H48" stroke="#ffffec" stroke-width="3"/>
    <path d="M25 49 30 33 44 31Z" fill="#fff36e" stroke="none"/>
    <path d="M49 43 51 49 57 51 51 53 49 59 47 53 41 51 47 49ZM9 3 11 8 16 10 11 12 9 17 7 12 2 10 7 8" fill="#fff5b3" stroke="#ffa01b" stroke-width="1.7"/></g>`,
  heal:`<path d="M32 59C23 54 3 41 3 23A16 16 0 0 1 32 14A16 16 0 0 1 61 23C61 40 41 54 32 59Z" fill="#ca1951" stroke="#8b1244" stroke-width="3"/>
    <path d="M32 54C23 49 6 37 6 22A14 14 0 0 1 32 16A14 14 0 0 1 58 22C58 37 41 49 32 54" fill="url(#berry)" stroke="#ff8671" stroke-width="2"/>
    <path d="M10 21Q12 12 20 13M45 12Q51 12 53 17" stroke="#fff7e5" stroke-width="4"/>
    <path d="M21 32H43M32 21V43" stroke="#c5114f" stroke-width="9"/>
    <path d="M21 30H43M32 19V41" stroke="#fffef3" stroke-width="8"/>
    <path d="M9 28L11 31" stroke="#ffd5b2" stroke-width="2.6"/>`,
  freeze:`<g transform="translate(32 32)" stroke-width="2.5" stroke="#1e57be">
    ${[0,60,120,180,240,300].map(a=>`<g transform="rotate(${a})">
    <path d="M-4-4 -4-11 -11-18 -10-22 -4-19 -4-26 0-31 4-26 4-19 10-22 11-18 4-11 4-4Z" fill="url(#aqua)"/>
    <path d="M0-29V-9L-3-13V-25Z" fill="#fff" stroke="none"/>
    </g>`).join('')}
    <path d="M0-10 9-5 9 5 0 10-9 5-9-5Z" fill="#5debff" stroke="#e6ffff"/>
    <path d="M0-7 6 0 0 7-6 0" fill="#237df6" stroke="#8ffffe"/></g>`,
  hint:`<g transform="rotate(10 32 32)"><path d="M22 44C22 38 12 34 12 23A20 20 0 0 1 52 23C52 35 42 38 42 44L37 47H27Z" stroke="#ae5004" stroke-width="3.4" fill="url(#honey)"/>
    <path d="M18 25A14 15 0 0 1 45 19Q32 15 18 25" fill="#ffff89"/>
    <path d="M19 21Q21 10 31 10" stroke="#fff" stroke-width="4.8" fill="none"/>
    <circle cx="18" cy="28" r="2.6" fill="#fff7c6"/>
    <path d="M32 16L36 24 44 25 38 31 40 39 32 35 25 39 26 31 21 26 28 24Z" stroke="#ffa100" stroke-width="2" fill="#fffce2"/>
    <path d="M22 44H42V54L36 60H28L22 55Z" stroke="#294486" stroke-width="3" fill="url(#sapphire)"/>
    <path d="M25 48L40 46M25 54L38 52" stroke="#d9fdff" stroke-width="3.2"/></g>
    <path d="M8 9L4 5M6 24 1 25M58 10 62 6M56 35L62 37" stroke="#ffae10" stroke-width="4"/>`,
  undo:`<path d="M26 9Q26 4 22 7L4 24Q0 28 5 32L22 48Q26 51 26 46V37C41 35 50 41 47 54Q46 60 51 56C69 40 59 17 26 18Z" stroke="#154393" stroke-width="4" fill="#1d56be"/>
    <path d="M25 8 4 27 25 44V33Q54 30 50 53C67 33 51 18 25 19Z" stroke="#43deff" stroke-width="1.8" fill="url(#sapphire)"/>
    <path d="M8 27 22 13M31 22Q45 23 51 31" fill="none" stroke="white" stroke-width="3.5"/>
    <path d="M5 28 25 44V33Q48 30 52 45Q50 23 5 28Z" fill="#1363e4" opacity=".42"/>`,
  star:`<path d="${star}" fill="#da6012" stroke="#a94918" stroke-width="3" transform="translate(0 2)"/>
    <path d="${star}" fill="url(#honey)" stroke="#ffe870" stroke-width="2" transform="translate(2 1) scale(.94)"/>
    <path d="M6 27 28 25 32 9 37 24 57 25Q32 27 13 34Z" fill="#fffcb0" opacity=".65"/>
    <path d="M12 26L24 24 31 11" fill="none" stroke="#fff" stroke-width="3.2" />
    <path d="M16 54 32 35 48 54 32 46Z" fill="#ff9f15" opacity=".7"/>`,
  chest:`<g stroke="#6d2440" stroke-width="2.2">
    <path d="M5 32 3 22Q1 9 13 8L47 4Q56 3 58 12L61 22Z" fill="url(#metal)"/>
    <path d="M12 25Q9 12 16 10L43 7Q51 7 50 20Z" fill="url(#chestred)" stroke="#b3441c" stroke-width="1.5"/>
    <path d="M20 15L42 12" stroke="#ffbb9e" stroke-width="3"/>
    <path d="M3 25 59 16 61 23 5 33Z" fill="url(#gold)"/><path d="M6 30 59 22 54 38 12 40Z" fill="#ae4624"/>
    <path d="M7 31Q14 22 26 27Q33 17 42 25Q55 22 59 32Z" fill="#fffca0" stroke="#ffbb16"/>
    <g fill="url(#lemon)" stroke="#ffa504" stroke-width="1.6">
      <circle cx="14" cy="28" r="5"/><circle cx="23" cy="25" r="6"/><circle cx="43" cy="24" r="5"/><circle cx="53" cy="28" r="5"/></g>
    <path d="M5 31H59L57 53Q57 59 51 59H13Q7 59 7 53Z" fill="url(#honey)"/>
    <rect x="14" y="31" width="36" height="22" rx="2" fill="url(#chestred)" stroke="#b54817" stroke-width="2"/>
    <rect x="3" y="29" width="58" height="6" rx="2" fill="url(#lemon)" stroke="#a94b1c" stroke-width="1.8"/>
    <circle cx="32" cy="42" r="15" fill="url(#metal)"/>
    <circle cx="32" cy="42" r="11" fill="url(#chestred)" stroke="#c25423" stroke-width="1.6"/>
    <path d="M29 36 38 42 29 48Z" stroke="#fff" stroke-width="1.5" fill="#fff"/>
    <path d="M7 3 9 9 15 11 9 13 7 19 5 13-1 11 5 9M52 0L54 6 61 8 54 10 52 16 50 10 44 8 50 6" fill="#fffed2" stroke="#ffc434" stroke-width="1.4"/>
    <path d="M10 39V46M54 39V46" stroke="#fff5ab" stroke-width="2.5"/></g>`,
  jelly:'<g stroke="#99234f" stroke-width="3"><path d="M6 46L12 21Q14 14 23 14H41Q50 14 52 21L58 46C59 63 5 63 6 46Z" fill="url(#pink)"/><ellipse cx="32" cy="21" rx="20" ry="8" fill="#ffeeb5"/><path d="M22 12Q25 6 32 10Q39 6 42 12Q43 21 32 26Q21 21 22 12Z" fill="url(#berry)"/><path d="M31 11Q20 8 26 3L32 8L37 2Q43 8 31 11Z" fill="#a8fc68" stroke="#238642"/><path d="M17 33L15 44M37 34L39 46" stroke="#fff7df" stroke-width="5"/></g>',
  mahjong:'<g stroke="#074536" stroke-width="3"><g transform="rotate(-13 21 32)"><rect x="5" y="6" width="34" height="49" rx="7" fill="url(#sea)"/><rect x="5" y="5" width="34" height="44" rx="7" fill="#fff5c8"/><path d="M15 18V35M24 18V35" stroke-width="6" stroke="#12b27e"/></g><g transform="rotate(11 42 35)"><rect x="23" y="12" width="35" height="49" rx="7" fill="url(#sea)"/><rect x="23" y="10" width="35" height="43" rx="7" fill="#fff9df"/><circle cx="40.5" cy="32" r="10" stroke="#db2552" stroke-width="5"/><circle cx="40.5" cy="32" r="4" fill="#ed4260" stroke="none"/></g></g>',
  defense:'<g stroke="#251150" stroke-width="3"><path d="M5 6Q23 25 32 18Q41 25 59 6L56 28C70 58 5 72 7 28Z" fill="url(#violet)"/><ellipse cx="32" cy="37" rx="25" ry="20" fill="#241442"/><path d="M15 31Q25 31 28 39Q18 43 15 31M49 31Q39 31 36 39Q46 43 49 31" fill="#fff5ff" stroke="#fec6ff"/><path d="M25 23Q30 19 36 21" stroke="#cabaff" stroke-width="4"/></g>',
  clock:'<g stroke="#83421e" stroke-width="3"><rect x="24" y="3" width="16" height="12" rx="4" fill="url(#gold)"/><circle cx="32" cy="35" r="26" fill="url(#gold)"/><circle cx="32" cy="35" r="20" fill="#fffde0"/><path d="M32 21V35L42 41" stroke-width="6" stroke="#215261"/></g>',
  crystal:'<path d="M32 3L56 20L51 44L32 61L13 44L8 20Z" stroke="#bffbff" stroke-width="4" fill="url(#blue)"/><path d="M32 3L21 22L32 61L43 22Z" fill="#6ffbff" stroke="none"/><path d="M32 5L43 22L56 20M8 20L21 22L32 61" fill="#fff" stroke="none"/><path d="M8 20L43 22L32 5" stroke="#fff" stroke-width="2"/>',
  fullscreen:'<path stroke-width="7" d="M23 10H10V23 M41 10H54V23 M10 41V54H23 M54 41V54H41"/>',
  grid:'<path d="M6 6H25V25H6ZM39 6H58V25H39ZM6 39H25V58H6ZM39 39H58V58H39Z" fill="currentColor" stroke-width="4"/>',
  shuffle:'<g fill="none" stroke="#6322a9" stroke-width="12"><path d="M7 16C31 16 30 47 49 47M7 48C31 48 30 17 49 17"/></g><path d="M7 16C31 16 30 47 49 47M7 48C31 48 30 17 49 17" stroke="url(#violet)" stroke-width="7"/><path d="M43 6L60 17 43 28ZM43 36L60 47 43 58Z" stroke="#6126ac" stroke-width="3" fill="url(#violet)"/>',
  slice:'<g transform="rotate(-10 32 32)" stroke="#b12066" stroke-width="3"><path d="M17 13L41 10Q49 10 51 19L53 33 9 36 12 21Q13 15 17 13Z M8 44L55 40Q61 56 51 56L15 58Q5 57 8 44Z" fill="url(#pink)"/><path d="M15 26Q16 18 23 18" stroke="white" stroke-width="4"/></g><circle cx="49" cy="15" r="14" fill="url(#sea)" stroke="#137a8d" stroke-width="2"/><path d="M42 15H56 M49 8V22" stroke="#fff" stroke-width="5"/>',

  coin:`<circle cx="32" cy="34" r="29" stroke="#ad4907" stroke-width="2" fill="url(#amber)"/><circle cx="32" cy="30" r="28" fill="url(#gold)" stroke="#fff487" stroke-width="2"/><circle cx="32" cy="30" r="21" fill="url(#amber)" stroke="#fff774" stroke-width="2"/><path d="${star}" transform="translate(14 12) scale(.56)" stroke="#d56804" stroke-width="3" fill="url(#lemon)"/><path d="M10 20Q15 9 27 7" stroke="#fff" stroke-width="4" fill="none"/>`,
  wand:`<g transform="rotate(39 32 32)" stroke-width="3" stroke="#55189c"><rect x="28" y="24" width="9" height="42" rx="4" fill="url(#violet)"/><path d="M28 43L37 38M28 57L37 52" stroke="#ffd78b"/><path d="${star}" transform="translate(12 -3) scale(.64)" fill="url(#gold)" stroke="#dc5e01" stroke-width="4"/><path d="M24 15L29 13 32 7" stroke="white" fill="none"/></g><path d="M13 8L15 15 22 17 15 19 13 26 11 19 4 17 11 15M49 39L51 45 58 47 51 49 49 55 47 49 40 47 47 45" fill="#fff88e" stroke="#ffb42c" stroke-width="2"/>`,
  calendar:`<g transform="rotate(-7 32 32)" stroke-width="2.5"><rect x="6" y="11" width="52" height="49" rx="10" fill="#1381cc" stroke="#1d4585"/><rect x="6" y="9" width="52" height="46" rx="9" fill="url(#white)" stroke="#1d4585"/><path d="M6 24V18Q6 9 15 9H49Q58 9 58 18V24Z" stroke="#a22747" fill="url(#berry)"/><path d="M18 5V14M46 5V14" stroke="#454389" stroke-width="9"/><path d="M18 5V12M46 5V12" stroke="#d5faff" stroke-width="4"/><path d="${star}" transform="translate(18 25) scale(.44)" fill="url(#gold)" stroke="#ee8002" stroke-width="5"/><path d="M12 30H15M12 38H15M12 46H15M49 30H52M49 38H52M49 46H52" stroke="#63b7e8" stroke-width="4"/></g>`,
  shop:`<g stroke="#903832" stroke-width="2.2"><rect x="8" y="20" width="48" height="39" rx="4" fill="url(#wood)"/><rect x="13" y="32" width="17" height="15" rx="2" fill="url(#blue)"/><path d="M36 58V33H50V58" fill="#ab432e"/><path d="M4 20L12 5H52L60 20V24Q54 33 48 24Q41 33 37 24Q32 33 26 24Q20 33 15 24Q9 33 4 24Z" fill="url(#berry)"/><path d="M16 20L21 6H28L26 20V24Q21 32 16 24ZM38 20L36 6H43L47 20V24Q42 32 38 24Z" stroke="none" fill="#fff5dd"/><path d="M5 55H31" stroke="#ffcf64" stroke-width="6"/><circle cx="40" cy="45" r="2" fill="#ffd930" stroke="none"/></g>`,
  gift:`<g stroke="#962157" stroke-width="2.5"><path d="M31 22C7 23 5 -2 22 5Q30 8 31 22ZM33 22C58 23 59 -2 42 5Q34 8 33 22Z" fill="url(#berry)"/><rect x="8" y="25" width="48" height="35" rx="6" fill="url(#berry)"/><rect x="4" y="18" width="56" height="15" rx="5" fill="url(#pink)"/><path d="M25 18H39V60H25Z" stroke="#e98710" fill="url(#gold)"/><path d="M10 23H19M45 23H52" stroke="#fff5e5"/><path d="${star}" fill="url(#lemon)" stroke="#e76e11" stroke-width="5" transform="translate(19 23) scale(.41)"/></g>`,
  video:'<rect x="3" y="10" width="58" height="45" rx="9" fill="currentColor"/><path d="M26 22L43 33L26 43Z" stroke="#fff" stroke-width="4" fill="#fff"/>',
  play:'<path d="M14 10Q14 3 22 7L56 27Q64 32 56 37L22 57Q14 61 14 54Z" fill="currentColor"/>',
  plus:'<path d="M12 32H52M32 12V52"/>',
  close:'<path d="M14 14L50 50M14 50L50 14"/>',
  back:'<path d="M30 12L10 32L30 52M14 32H55"/>',
  pause:'<path d="M21 15V49M43 15V49" stroke-width="13"/>',
  help:'<path d="M17 21C17 2 54 3 46 24C43 32 32 30 32 39M32 53V54"/>',
  mute:'<path d="M5 25H15L30 11V53L15 39H5Z" fill="currentColor" stroke-width="5"/><path d="M42 24L58 40M58 24L42 40" stroke-width="6"/>',
  sound:'<path d="M5 25H15L30 11V53L15 39H5Z" fill="currentColor" stroke-width="5"/><path d="M41 21Q50 32 41 43 M50 12Q66 32 50 52" stroke-width="6"/>',
  lock:'<rect x="12" y="27" width="40" height="31" rx="7" fill="currentColor" stroke="none"/><path d="M19 29V21A13 13 0 0 1 45 21V29"/>',
  settings:`<g fill="currentColor" stroke="none">${Array.from({length:8},(_,i)=>'<rect x="26" y="2" width="12" height="15" rx="3" transform="rotate('+i*45+' 32 32)"/>').join('')}<path fill-rule="evenodd" d="M32 8a24 24 0 1 1 0 48a24 24 0 1 1 0-48M32 21a11 11 0 1 1 0 22a11 11 0 1 1 0-22"/></g>`,
};
export function sprite(){
  return '<svg class="sprite" aria-hidden="true"><defs>'+Object.entries(paints).map(([k,v])=>'<linearGradient id="'+k+'" x2="0%" y2="100%">'+v.map((color,i)=>'<stop offset="'+i/2+'" stop-color="'+color+'"/>').join('')+'</linearGradient>').join('')
    + Object.entries(icons).map(([id,p])=>'<symbol id="i-'+id+'" viewBox="0 0 64 64">'+p+'</symbol>').join('')+'</defs></svg>';
}
export function icon(id) {
  return '<svg aria-hidden="true" class="icon i-'+id+'" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="'+(['coin','star','wand','undo','hint','calendar','shop','gift','chest','play','video'].includes(id)?0:9)+'" stroke-linecap="round" stroke-linejoin="round"><use href="#i-'+id+'"/></svg>';
}
