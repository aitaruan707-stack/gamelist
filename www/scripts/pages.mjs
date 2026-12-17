// Static entries keep the game descriptions readable without running the engine.
import {coverPath} from './game-art.mjs';
import {tourGames} from './tour.mjs';
import {collection} from './collection.mjs';
import {details,detailSchema} from './details.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const {domain,name:siteName,publisher:adPublisher}=JSON.parse(await readFile(join(root,'site.json')));
const {stages}=JSON.parse(await readFile(join(root,'api/v1/config.json')));
// The tour's internal category labels are too broad for individual page titles.
const tourCopy={
  wild:{title:'Animal Merge Strategy'},
  hoard:{title:'Magnetic Treasure Sweeper'},
  ping:{title:'Seaside Table Tennis',summary:'Play table tennis to 11 and win by two. Brush the ball sideways to curve a return, drive with topspin or pull back for a short serve.'},
  padel:{title:'Clay Court Singles & Padel',summary:'Play a tennis tie-break on clay or switch to padel on a glass court. Aim your serve across the net, then alternate deep drives and lobs.'},
  slice:{title:'Candy Slicing Clicker'},
  stunt:{title:'Ramp & Flip Stunt Racing'},
  tide:{title:'Ghost Ship Sailing Adventure'},
  stamp:{title:'Layered Stamp Puzzle',summary:'Match a postcard by stamping one color at a time. Choose which ink goes on top, peel away masks and complete 50 prints across 20 designs.'},
  fishing:{title:'Reef Fishing & Boat Upgrades'},
  shuttle:{title:'Singles Badminton',summary:'Play badminton to 7 or 21 points. Serve diagonally, draw your opponent forward with a drop shot and time a jump smash into the open court.'},
  idol:{title:'Pop Dress-Up & Rhythm Game',summary:'Choose an outfit, hair color and accessories for each fan request. Take your look on stage and tap three rhythm lanes on a 50-stop pop tour.'},
  moto:{title:'Dirt Bike Time Trials'}
};
export const catalogue=[
  {id:'jelly',slug:'jelly-orchard',color:'#be265a',genre:'Physics puzzle',
    en:{name:'Jelly Orchard',title:'Free Jelly Slicing Puzzle',
      summary:'Swipe through bouncing fruit jelly in 50 free puzzle levels. Slice the exact number of pieces, separate the stars and keep linked pairs together.',
      sections:[
        ['How do I slice the jelly?', 'Drag a straight line all the way through the jelly. The counter shows how many pieces you need. A single swipe can split several jellies. Use the ribbon to preview your cut. The percentages around the plate show each share. On a keyboard, rotate with Left and Right, move with Up and Down and cut with Space.'],
        ['What do the stars mean?', 'From level 7, leave one star in each piece. From level 25, two stars linked by a sugar thread count as one group. Keep the thread intact.'],
        ['How do I earn three stars?', 'Use only the cuts you start with. Skip hints and undos. An invalid swipe costs nothing. Evenness in the first six levels compares the smallest piece with the largest and adds up to 100 points without affecting stars. You can replay a level to beat your score.']
      ]},
    zh:{name:'星莓果冻园',title:'在线果冻切割益智游戏',
      summary:'星莓果冻园是一款有 50 关的免费切割益智游戏。划开弹跳的水果果冻，在限定刀数内分出指定块数，后期还要让连心双星留在同一块。支持手机和电脑。',
      sections:[
        ['怎样一刀切出多块？','从果冻一侧按住，划直线穿过另一侧。一刀可以切中多个果冻。按住时看下方丝带上的预判，调整好角度再松手。键盘左右键旋转，上下键平移，空格切割。'],
        ['盘子上的星星有什么用？','从第 7 关起，每块果冻要留一颗星。第 25 关开始，糖丝连接的两颗星算一组，切割时要保留整条糖丝。'],
        ['怎样获得三星？','不使用提示或撤销，在原定刀数内完成即可。无效划线不扣刀数。前六关的均匀度表示最小块面积占最大块的比例，最多加 100 分，不影响星级。']
      ]}},
  {id:'mahjong',slug:'bamboo-mist-mahjong',color:'#07594e',genre:'Mahjong solitaire',
    en:{name:'Bamboo Mist Mahjong',title:'Free Mahjong Solitaire Online',
      summary:'Match uncovered tiles in 50 timed mahjong solitaire layouts. Look for open edges, build combos and clear each layered board for free on mobile or desktop.',
      sections:[
        ['Which tiles can I match?', 'The timer starts with your first valid selection. Match two identical tiles. The counter shows the number of available pairs. Each tile must be uncovered and have space on its left or right. Hold to magnify a free tile. Drag to a match to see which tiles will open. Or use the arrows and Enter.'],
        ['How can I open more pairs?', 'Start with the top layer. If you see three identical tiles, choose the pair that reveals more of the row underneath. Make another match within 3.25 seconds to extend your combo. From level 25, every five quick matches restore up to three seconds.'],
        ['What if no moves remain?', 'The panda reshuffles a blocked board for free. You can use a hint to find a playable pair or undo a match. Undo does not restore the time you spent.']
      ]},
    zh:{name:'竹雾麻将',title:'在线单人麻将配对消除游戏',
      summary:'竹雾麻将是一款免费单人麻将配对游戏。挑战 50 个立体牌阵，在倒计时内找出两张相同的可用牌，连续消除获得额外分数。手机和电脑都能直接玩。',
      sections:[
        ['哪两张牌可以配对？','第一次有效选牌后开始计时。看下方可配对数，找到两张相同的牌。每张牌都要上方无遮挡，且左侧或右侧至少有一边空着。长按放大可用牌，拖到另一张同牌可预览即将解开的牌。也可用方向键和回车操作。'],
        ['怎样打开更多牌？','先观察高层。如果有三张同图案的牌，优先选择能露出更多底牌的一对。上次配对后 3.25 秒内再次配对可延续连击。第 25 关起，每连击 5 次最多回补 3 秒。'],
        ['没有可配对的牌怎么办？','无路可走时，熊猫会免费重排剩余牌。也可以使用提示查看可行配对，或撤销上一步。撤销不会恢复用掉的时间。']
      ]}},
  {id:'defense',slug:'corgi-crystal-guard',color:'#29205e',genre:'Tower defense',
    en:{name:'Corgi Crystal Guard',title:'Free Fantasy Tower Defense Game',
      summary:'Defend a crystal with a corgi wizard in 50 free tower defense levels. Build towers, switch lanes and focus your spells on shadows that slip through.',
      sections:[
        ['How do I protect the crystal?', 'Tap a plus sign to build a tower, then start the wave. Drag to move, tap the ground to walk to a spot or steer with WASD or the arrow keys. Tap a shadow to make your corgi and towers focus on it when in range. Tap it again to release.'],
        ['Where should I spend blue shards?', 'Build a tower for 25 shards. Tap it to upgrade for 40 shards, then 60. Press and hold to preview the next upgrade. Two more sites open after wave one. Shards last one battle. Coins buy boosters.'],
        ['How do I earn three stars?', 'Finish the last wave with at least 90 crystal HP. During a wave, tap Frost to slow a group. Switch to Star to shatter the ice for 50% extra damage on the first hit. Press Q to switch on desktop.']
      ]},
    zh:{name:'柯基守晶记',title:'在线魔法塔防游戏',
      summary:'柯基守晶记是一款免费的即时塔防游戏。操控柯基法师，收集蓝晶建造魔法塔，在 50 个关卡中抵御暗影，守住水晶。支持手机触控和电脑键盘。',
      sections:[
        ['怎么保护水晶？','点击加号建塔，再点开始战斗。拖动移动，松手即停，轻点地面可自动走过去。也可用 WASD 或方向键移动。柯基法师会对附近的暗影自动施法。'],
        ['蓝晶和金币怎么用？','新建一座塔消耗 25 蓝晶，长按可预览，轻点升级，分别消耗 40 和 60 蓝晶。第一波结束后会开放两个新塔位。蓝晶只在本局有效，金币可以购买道具。'],
        ['怎样拿到三星？','守住最后一波并保留至少 90 点水晶耐久。战斗中点霜环让暗影群减速，再切星火，首次击中减速目标可碎冰，额外造成 50% 伤害。键盘按 Q 切换。']
      ]}},
  ...collection,...tourGames.map(g=>({...g,en:{...g.en,...tourCopy[g.id]}}))
];
const coverText={
  jelly:'A glowing diagonal cut divides pink fruit jelly on a white plate.',
  mahjong:'Two matching lotus tiles light up on a layered mahjong board.',
  defense:'A corgi wizard in a violet hat raises a star-tipped staff.',
  prism:'Red, yellow and white tiles form a mosaic heart.',
  velvet:'A black eight ball, cue and striped balls on teal felt.',
  puffin:'Three puffins in goggles and red scarves fly through a gold hoop above the sea.',
  glowcap:'Fireflies circle a glowing mushroom spirit among tree stumps.',
  sunbay:'A queue of cars approaches two toll booths by the beach.',
  wild:'Two foxes, a deer and a bear face rival bears in a woodland clearing.',
  hoard:'A magnetic sweeper collects colored gems and coins.',
  ping:'A red paddle meets a bouncing white ball on a seaside table.',
  padel:'A yellow tennis ball beside a racket over a red clay court.',
  slice:'A bright swipe splits a pink candy cat.',
  stunt:'An orange car starts a barrel roll on a bridge at sunset.',
  tide:'Four purple ghost ships surround a boat with red-striped sails.',
  stamp:'A wooden stamp and a fox print beside the sample postcard.',
  fishing:'A blue fish on a hook beneath a fishing boat.',
  shuttle:'A badminton player reaches for the shuttle on a green court.',
  idol:'A pop singer in lilac performs beside three rhythm lanes.',
  moto:'A rider lifts the front wheel of a dirt bike over a desert jump.'
};
// Play frames are 16:9. The four illustrated covers retain their native dimensions.
const artSizes={defense:[768,1024],velvet:[1050,700],puffin:[1050,700],padel:[1200,800]};
export function gameArt(g){
  const [width,height]=artSizes[g.id]||[960,540];
  return {path:coverPath(g.id),width,height,alt:coverText[g.id]};
}
export function filename(g,zh=false){return g.slug+(zh?'-zh':'')+'.html';}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const jsonLd=data=>JSON.stringify(data).replaceAll('<','\\u003c');
function markup(g,base,games){
  const portal=games.length>1;
  const content=g.en;
  const title=content.name+' – '+content.title+' | '+siteName,url=base+filename(g);
  const art=gameArt(g);
  const {path,width,height,alt}=art,image=base+path;
  const page=detailSchema(g,url,base,portal);
  page.primaryImageOfPage={'@type':'ImageObject',url:image,width,height,description:alt};
  const publisher={'@type':'Organization',name:siteName};
  if(portal)Object.assign(publisher,{'@id':base+'#organization',url:base});
  const entity={
    '@context':'https://schema.org','@type':'VideoGame','@id':url+'#game',
    name:content.name,description:content.summary,
    url,image,mainEntityOfPage:{'@id':page['@id']},inLanguage:'en',genre:g.genre,gamePlatform:'Web browser',
    applicationCategory:'GameApplication',softwareRequirements:'A web browser with JavaScript and HTML Canvas support.',isAccessibleForFree:true,
    playMode:g.id==='velvet'?['https://schema.org/SinglePlayer','https://schema.org/MultiPlayer']:'https://schema.org/SinglePlayer',
    numberOfPlayers:g.id==='velvet'?{'@type':'QuantitativeValue',minValue:1,maxValue:2}:{'@type':'QuantitativeValue',value:1},
    publisher,offers:{'@type':'Offer',price:'0',priceCurrency:'USD',url}
  };
  // Standalone packages include a play frame only when it doubles as the cover.
  if(portal||path.startsWith('assets/plays/'))entity.screenshot=base+'assets/plays/'+g.id+'.webp';
  return `<!doctype html>
<html lang="en" data-game="${g.id}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="${g.color}">
  <meta name="google-adsense-account" content="${escape(adPublisher)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(content.summary)}">
  <link rel="canonical" href="${escape(url)}">
  <link rel="alternate" hreflang="en" href="${escape(url)}">
  <link rel="alternate" hreflang="x-default" href="${escape(url)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${escape(siteName)}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(content.summary)}">
  <meta property="og:locale" content="en_US">
  <meta property="og:image" content="${escape(image)}">
  <meta property="og:image:type" content="image/webp">
  <meta property="og:image:width" content="${width}">
  <meta property="og:image:height" content="${height}">
  <meta property="og:image:alt" content="${escape(alt)}">
  <meta property="og:url" content="${escape(url)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(title)}">
  <meta name="twitter:description" content="${escape(content.summary)}">
  <meta name="twitter:image" content="${escape(image)}">
  <meta name="twitter:image:alt" content="${escape(alt)}">
  <link rel="icon" href="assets/star.svg" type="image/svg+xml">
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="assets/css/details.css">
  <link rel="stylesheet" href="assets/css/comments.css">
  <link rel="prefetch" href="assets/${g.id}.webp" as="image">
  <link rel="modulepreload" href="games/${g.id}.mjs">
  <script type="application/ld+json">${jsonLd(entity)}</script>
  <script type="application/ld+json">${jsonLd(page)}</script>
  <script type="module" src="app.mjs"></script>
</head>
<body class="${g.id}"${portal?' data-catalog="games.html"':''}>
  <main id="app" tabindex="-1"><div class="loading" role="status"><h1>${content.name}</h1></div></main>
  <div id="curtain" hidden><section id="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"></section></div>
  <div id="toast" role="status"></div>
  <div id="effects" role="status" aria-live="polite"></div>
  ${details(g,games,stages,art)}
  <noscript><p>Enable JavaScript to play.</p></noscript>
</body>
</html>\n`;
}
function redirect(start,base){
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>${start.en.name}</title>
<link rel="canonical" href="${escape(base+filename(start))}">
<script>location.replace("${filename(start)}"+location.search+location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=${filename(start)}"></noscript>
</head><body><a href="${filename(start)}">${start.en.name}</a></body></html>\n`;
}
function sitemap(pages,manifest){
  const images=new Map(manifest.map(g=>[g.url,g.image]));
  const rows=[...new Set([...pages,...images.keys()])].map(url=>{
    const image=images.get(url);
    const art=image?'<image:image><image:loc>'+escape(image)+'</image:loc></image:image>':'';
    return '  <url><loc>'+escape(url)+'</loc>'+art+'</url>';
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n'+
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+
    rows.join('\n')+'\n</urlset>\n';
}
function readingList(base,manifest,pages,{guides,collections,featured}){
  const portal=manifest.length>1;
  const title=portal?siteName:manifest[0].name;
  const intro=portal?`${manifest.length} free browser games in English with ${stages} levels per game.`:
    `A free browser game in English with ${stages} levels.`;
  const sections=['# '+title,'> '+intro+' Play on mobile or desktop. Progress is saved in your browser.'];
  function section(heading,entries){
    if(!entries.length)return;
    const lines=entries.map(({title,url,description})=>`- [${title}](${url})`+(description?' — '+description:''));
    sections.push('## '+heading+'\n\n'+lines.join('\n'));
  }
  section(portal?'Playable games':'Play',manifest.map(g=>({
    title:g.name,url:g.url,description:g.description+` [How to play ${g.name}](${g.details})`
  })));
  if(portal){
    const published=new Set(pages);
    const isFeatured=g=>featured.has(g.url);
    section('Featured guides',guides.filter(isFeatured));
    section('More guides',guides.filter(g=>!isFeatured(g)));
    section('Topics and collections',collections);
    const nav=[
      ['Home',''],['All games','games.html'],['Guides','guides.html'],['Topics','topics.html'],
      ['About','about.html'],['Editorial policy','editorial-policy.html'],['Contact','contact.html'],
      ['Privacy policy','privacy-policy.html'],['Terms of use','terms-of-service.html']
    ];
    section('Explore '+siteName,nav.map(([title,path])=>({title,url:base+path})).filter(g=>published.has(g.url)));
  }
  const feeds=[{title:'Game catalog (JSON)',url:base+'api/v1/games.json'},{title:'Sitemap',url:base+'sitemap.xml'}];
  if(portal)feeds.push({title:'Guides (RSS)',url:base+'rss.xml'});
  section('Data and feeds',feeds);
  return sections.join('\n\n')+'\n';
}
export async function renderPages(folder,games=catalogue,base='https://'+domain+'/'){
  if(!base.endsWith('/'))base+='/';
  const portal=games.length>1;
  const manifest=games.map(g=>({slug:g.slug,name:g.en.name,genre:g.genre,levels:stages,
    url:base+filename(g),details:base+filename(g)+'#details',description:g.en.summary,image:base+coverPath(g.id)}));
  await writeFile(join(folder,'api/v1/games.json'),JSON.stringify(manifest,null,2)+'\n');
  for(const g of games){
    await writeFile(join(folder,filename(g)),markup(g,base,games));
    // Keep shared preview bookmarks working. New standalone sites only ship English URLs.
    if(folder===root)await writeFile(join(folder,filename(g,true)),redirect(g,base));
  }
  let pages=[];
  const discovery={guides:[],collections:[],featured:new Set()};
  if(portal){
    const {renderPlatform}=await import('./platform.mjs');
    const {FEATURED}=await import('./content.featured.mjs');
    pages=renderPlatform(join(folder,'/'),games,stages,base,discovery);
    discovery.featured=new Set(FEATURED.map(a=>base+'guides/'+a.slug+'.html'));
  }else{
    await writeFile(join(folder,'index.html'),redirect(games[0],base));
  }
  await writeFile(join(folder,'sitemap.xml'),sitemap(pages,manifest));
  await writeFile(join(folder,'robots.txt'),'User-agent: *\nAllow: /\nDisallow: /site.json\nDisallow: /tests/\nDisallow: /scripts/\n\nSitemap: '+base+'sitemap.xml\n');
  await writeFile(join(folder,'llms.txt'),readingList(base,manifest,pages,discovery));
}
if(process.argv[1]===fileURLToPath(import.meta.url))await renderPages(root);
