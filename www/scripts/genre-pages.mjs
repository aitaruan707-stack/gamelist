import { groups, categoryPaths } from './library.mjs';

// Each collection answers a choice a player can make before opening a game.
export const genreInfo = {
  Puzzle: {
    title:'Free Puzzle Games for Slicing, Matching and Printing',
    intro:'Want to plan a few moves ahead? Work backward through the ink layers in Petal Press. For a puzzle against the clock, try Bamboo Mist Mahjong.',
    reading:'jelly-orchard-slicing'
  },
  Sports: {
    title:'Free Sports Games • Pool, Tennis and Badminton',
    intro:'Share a screen for eight-ball, try a tennis tie-break on clay or practice a spinning serve in table tennis. For a short badminton match, choose seven points.',
    reading:'velvet-eight-guide'
  },
  Action: {
    title:'Free Action Games • Flying, Survival and Sailing',
    intro:'In Puffin Rush you steer a whole flock. If you prefer to pick your own route, weave around tree stumps in Glowcap Grove or sail between reefs in Tempest Tails.',
    reading:'puffin-rush-guide'
  },
  Racing: {
    title:'Free Racing Games • Dirt Bikes and Stunt Cars',
    intro:'Race the clock on a dirt bike in Mesa Moto or chase a rival above the bay in Nitro Skyline. Both reward clean landings, but the run-up to each ramp feels different.',
    reading:'mesa-moto-guide'
  },
  Strategy: {
    title:'Free Strategy Games • Tower Defense, Merging and Management',
    intro:'Choose where to build in Corgi Crystal Guard, who goes in the front row in Wildheart Valley or when to open another toll booth in Sunbay Express.',
    reading:'corgi-crystal-guard-towers'
  },
  Casual: {
    title:'Free Casual Games • Fishing, Collecting, Candy and Music',
    intro:'Try a steady hand with the fishing line or draw a path through a vault of gems. For a faster beat, put a stage outfit together and tap along in Nova Encore.',
    reading:'finfolk-bay-guide'
  }
};
const moves = {
  jelly:'Look for a line through the center. To make four pieces in two cuts, cross the first cut while both halves are still close together.',
  mahjong:'Start at the top of the stack. If two tiles share a symbol, check that each has a free left or right side before picking the pair.',
  prism:'Check the outside edge of the mosaic. A color that touches several exposed tiles can open a path to the next gem.',
  stamp:'Find an edge where two colors overlap. The color with an unbroken outline goes on last, so set that stamp aside.',
  velvet:'Start a local match to take turns on one screen. Aim through the target ball toward a pocket, then check where the white ball will stop.',
  ping:'Try a straight return first. On the next bounce, brush across the ball and watch how far the spin pulls it sideways.',
  padel:'Pick clay for tennis or glass for padel. Serve diagonally, then try a deep lob when your opponent comes up to the net.',
  shuttle:'Send a clear toward the back line. Once your opponent retreats, use a soft drop to bring them all the way back to the net.',
  puffin:'Line up with the hoop that adds birds. Look past it as you pass through so you can steer toward the next opening early.',
  glowcap:'Circle a stump to keep a gap between you and the wisps. Leave a way out before following a firefly into a tight space.',
  tide:'Check the direction of the lighthouse before leaving port. Plan a return route around the reefs as you collect stars.',
  moto:'Load the suspension as you approach the lip. Level the bike with the slope before the tires touch down.',
  stunt:'Follow the blue arrows into the first ramp. Practice a clean landing before adding a barrel roll for extra nitro.',
  defense:'Place the first towers where their range covers the approaching shadows. Keep an eye on the other lane while you cast a spell.',
  wild:'Put a bear in front of a healing deer. Before merging two animals, check which space will be left open in your formation.',
  sunbay:'Sweep across the booths to collect fares. If the line keeps growing between passes, put the next payout toward another lane.',
  hoard:'Draw a curve through a dense cluster of gems, then bank the haul and sort it by color before buying an upgrade.',
  slice:'Tap to weaken the shell. Charge a slice and swipe across the widest part of the candy figure.',
  idol:'Check the requested outfit, accessory and fabric color before taking the stage. Watch all three lanes for the first beat.',
  fishing:'Watch the direction of a school before lowering the hook. Guide it into the path of a valuable fish and reel the catch aboard.'
};
const route = label => '/collections/' + label.toLowerCase() + '.html';
export function genreLinks(current='', footer=false) {
  return `<nav class="${footer?'genre-footer':'genre-links'}" aria-label="${footer?'Footer game categories':'Browse games by genre'}">${Object.keys(groups).map(label =>
    `<a href="${route(label)}"${current===label?' aria-current="page"':''}>${footer?'':`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${categoryPaths[label]}"/></svg>`}${label}</a>`).join('')}</nav>`;
}
export function genrePage(label, {games,gameList,gameUrl,findArticle,articleUrl,breadcrumbs,e,gameGuides}) {
  const {title,intro,reading} = genreInfo[label];
  const lineup = groups[label].map(id=>games.find(g=>g.id===id));
  const guide = findArticle(reading);
  const list = {
    '@type':'ItemList', name:label+' games', numberOfItems:lineup.length,
    itemListElement:lineup.map((game,i)=>({...gameList.itemListElement[games.indexOf(game)],position:i+1}))
  };
  const path=route(label), heading=label+' games';
  return {path,title,description:intro,active:'collections',schema:[list],crumbs:[['Games','/games.html'],[heading,path]],
    art:{src:'/assets/plays/'+lineup[0].id+'.webp',width:960,height:540,alt:lineup[0].en.name+' gameplay'},
    main:`<div class="wrap collection-page">
    ${breadcrumbs([['Games','/games.html'],[heading]])}
    <header class="page-intro"><h1>${heading}</h1><p class="lead">${e(intro)}</p></header>
    ${genreLinks(label)}
    <ul class="collection-list">${lineup.map((game,i)=>`<li>
      <a class="game-frame" href="${gameUrl(game)}" aria-label="Open ${e(game.en.name)}"><img src="/assets/plays/${game.id}.webp" alt="" width="960" height="540" ${i>1?'loading="lazy"':''}></a>
      <div><span class="category">${e(game.genre)}</span><h2>${e(game.en.name)}</h2><p>${e(moves[game.id])}</p>
      <div class="game-options"><a class="button" href="${gameUrl(game)}">Play <span class="visually-hidden">${e(game.en.name)}</span></a>
      <a href="${gameUrl(game)}#details">How to play<span class="visually-hidden"> ${e(game.en.name)}</span></a>
      <a href="${articleUrl(gameGuides.get(game.id))}">Guide<span class="visually-hidden"> for ${e(game.en.name)}</span></a></div></div></li>`).join('')}</ul>
    <aside class="more-reading"><span>Related guide</span><a href="${articleUrl(guide)}">${e(guide.title)} →</a></aside>
  </div>`};
}
