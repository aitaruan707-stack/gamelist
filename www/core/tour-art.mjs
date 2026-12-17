// Vector inlays use the enamel and metal paints of the existing icon atlas.
const shape=(d,paint,stroke='#392460',w=2.6)=>'<path d="'+d+'" fill="url(#'+paint+')" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const line=(d,s='#fff',w=3.5)=>'<path d="'+d+'" stroke="'+s+'" stroke-width="'+w+'" fill="none"/>';
const use=(key,x=0,y=0,w=64)=>'<use href="#i-'+key+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'"/>';
const bead=(x,y,r,tone='white')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+tone+')" stroke="#35215a" stroke-width="2.4"/>';
const bat=shape('M21 34L34 46 13 62 3 52Z','wood')+bead(39,25,22,'berry')+line('M22 26Q25 12 38 9');
const tennis=bead(32,32,28,'gold')+'<circle cx="32" cy="32" r="26.4" fill="#bcd919"/><circle cx="28" cy="27" r="21" fill="#e4fa47"/>'+
  line('M18 9C31 29 11 28 8 42M54 17C37 21 42 45 28 58','#fffde1',4)+line('M29 14L36 13','#fbff99',5);
const shuttle=shape('M7 14Q24-2 57 9L41 44H23Z','white')+line('M20 15L29 45M36 12L32 41M48 14L38 41M19 34H43','#4ea8ca',2.7)+bead(32,49,11,'cream')+line('M22 43H42','#3e286b',6);
const wheel=bead(32,32,28,'wood')+bead(32,32,21,'sapphire')+line('M32 11V53M11 32H53M18 18L46 46M18 46L46 18','#fef2bd',3)+bead(32,32,8,'gold');
const paw=shape('M15 43Q31 17 48 41Q64 63 36 57Q32 55 25 58Q0 62 15 43Z','gold')+[[10,28],[23,14],[41,14],[54,28]].map(([x,y])=>bead(x,y,7,'honey')).join('');
const magnet=shape('M3 8H22V36A10 10 0 0 0 42 36V8H61V33A29 29 0 0 1 3 33Z','berry')+shape('M3 6H22V19H3ZM42 6H61V19H42Z','white')+line('M8 24V35L11 42');
const press=shape('M7 45H57V58H7Z','berry')+shape('M4 44V35L25 29V23A13 13 0 1 1 39 23V29L60 35V44Z','wood')+line('M8 37H53M24 13Q26 8 31 8','#ffec94');
const sail=shape('M32 3L8 41H32ZM36 7Q55 16 58 40H36Z','chestred')+line('M18 30L27 17M41 18L43 33','#fff2ba')+shape('M3 45H61L47 59H17Z','wood');
const fish=shape('M19 20Q39 2 62 31Q47 60 19 45L3 53 7 33 3 12Z','gold')+line('M18 23Q26 32 18 42M31 19Q41 31 31 47','#f96018',6)+bead(47,28,5)+line('M22 21L29 18');
const flare=shape('M30 3Q60 30 55 45Q52 60 32 60Q-1 58 13 17L24 29Z','berry')+shape('M34 23Q58 54 32 57Q12 51 34 23Z','gold','#f4770a',2);
const loop=shape('M13 25A24 24 0 1 1 21 51L27 39A12 12 0 1 0 23 25L34 23 18 41 1 23Z','violet')+line('M19 21Q25 8 41 12');
const mic=shape('M4 52L27 25 42 39 13 61Z','violet')+bead(41,22,19,'pink')+line('M27 21L42 9M26 31L53 12M35 37L56 20','#fff6c7',2);
export const tourArt={
  pawn:paw,paw,wild:paw,hoard:magnet,magnet,ping:bat,padel:tennis,shuttle,
  fishing:fish,stamp:press,stunt:wheel,moto:wheel,tide:sail,idol:mic,wide:bat+use('plus',0,1,23),
  roar:shape('M5 23H23L47 8V56L22 41H5Z','gold')+line('M54 18Q65 33 54 46','#fdef80',6),
  spin:loop+bead(36,35,10),portal:loop+use('star',20,21,30),blaze:flare,turbo:flare+use('flash',18,14,41),
  split:use('jelly')+line('M4 53L60 9','#681449',8)+line('M4 53L60 9','#edffff',4),
  gale:sail+line('M3 28H21M10 20H25','#95fbff'),
  net:line('M28 36L12 58','#8b392f',10)+line('M28 36L12 58','#ffdf4b',5)+bead(38,24,21,'sea')+line('M20 22L38 41M27 11L52 35M37 6L55 23M25 36L50 11M35 41L56 20M20 26L38 7','#fff',2),
  lure:fish+use('star',3,2,24),sparkle:use('star',1,10,49)+use('star',36,2,27),
  balance:wheel+line('M3 32H61','#332b58',12)+line('M3 32H61','#fff975',6)
};
