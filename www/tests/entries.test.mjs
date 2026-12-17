import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {catalogue,filename} from '../scripts/pages.mjs';
import {FEATURED} from '../scripts/content.featured.mjs';
import {ids} from '../core/store.mjs';
import {chapterName} from '../core/round.mjs';
import {loadouts,chestNames} from '../core/boosters.mjs';
const read=file=>readFile(new URL('../'+file,import.meta.url),'utf8');
const site=JSON.parse(await read('site.json')),origin='https://'+site.domain+'/';
const map=await read('sitemap.xml'),robots=await read('robots.txt'),summary=await read('llms.txt');
test('Featured guides have distinct covers and connect back to the games they describe',async()=>{
  const home=await read('index.html'), directory=await read('guides.html'),feed=await read('rss.xml');
  const row=home.split('id="editors-picks"')[1].split('</section>')[0];
  const cards=[...row.matchAll(/<article class="story story-featured [^>]+>(.*?)<\/article>/gs)].map(m=>m[1]);
  assert.equal(cards.length,4);
  assert.doesNotMatch(row,/\/assets\/fantasy\/|autoplay/);
  assert.match(row,/<video preload="none"[^>]+src="\/assets\/guides\/jelly-orchard\.mp4"/);
  const covers=new Set();
  for (const [index,guide] of FEATURED.entries()){
    const path='guides/'+guide.slug+'.html', article=await read(path),card=cards[index];
    assert.ok(card.includes('href="/'+path+'"') && card.includes(guide.shortTitle));
    assert.ok(directory.includes('href="/'+path+'"'));
    for (const file of [map,summary,feed]) assert.ok(file.includes(origin+path));
    const cover=card.match(/<img src="\/([^"]+)"/)[1];
    covers.add(cover);
    assert.match(cover,/^assets\/guides\//);
    assert.ok(card.includes(guide.teaser));
    assert.ok(article.includes('<figcaption>'+guide.caption+'</figcaption>'));
    assert.ok(article.includes('property="og:image" content="'+origin+cover+'"'));
    const schema=JSON.parse(article.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const entry=schema['@graph'].find(item=>item['@type']==='Article');
    assert.equal(entry.headline,guide.title);
    assert.equal(entry.image,origin+cover);
    if(guide.gameId){
      const game=filename(catalogue.find(g=>g.id===guide.gameId));
      assert.equal(entry.about.url,origin+game);
      assert.ok(article.includes('class="button" href="/'+game+'"'));
      assert.ok((await read(game)).includes('href="'+path+'"'));
    }
  }
  assert.equal(covers.size,cards.length);
});
test('Each game publishes one indexable English URL with matching structured data and help',async()=>{
  const canonical=new Set();
  for(const g of catalogue){
    const lang='en',content=g.en;
    const page=await read(filename(g)),url=origin+filename(g);
    const entity=JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.equal(entity['@type'],'VideoGame');assert.equal(entity.name,content.name);
    assert.equal(entity.url,url);assert.equal(entity.description,content.summary);
    assert.equal(entity['@id'],origin+filename(g)+'#game');
    for (const fragment of [
      'lang="'+lang+'" data-game="'+g.id+'"','<h1>'+content.name+'</h1>',
      'rel="canonical" href="'+url+'"','hreflang="en" href="'+origin+filename(g)+'"',
      '<article id="guide"',
      'content="'+entity.image+'"','<p>'+entity.description+'</p>',
      'rel="modulepreload" href="games/'+g.id+'.mjs"'
    ])assert.ok(page.includes(fragment),fragment);
    assert.equal((page.match(/<h3>/g)||[]).length,3);
    assert.ok(map.includes('<loc>'+url+'</loc>'));assert.ok(summary.includes(url));
    assert.equal(entity.inLanguage,'en');
    assert.doesNotMatch(page+map+summary,/zh-CN|zh_CN|-zh\.html|[\u3400-\u9fff]/u);
    canonical.add(url);
  }
  assert.equal(canonical.size,20);
  assert.ok(robots.includes('Sitemap: '+origin+'sitemap.xml'));
});
test('The 20 entries, save keys, 50 stages, chapters and three-item loadouts agree',async()=>{
  const c=JSON.parse(await read('api/v1/config.json'));
  assert.equal(c.stages,50);
  assert.equal(catalogue.length,20);
  assert.deepEqual(ids,catalogue.map(g=>g.id));
  for(const bindings of [loadouts,chestNames])assert.deepEqual(Object.keys(bindings).sort(),[...ids].sort());
  for(const items of [c.prices,c.initial.stock,c.video.stock])assert.equal(items.length,3);
  for(const id of ids){
    const module=await import('../games/'+id+'.mjs');
    const count=id==='jelly'?module.levelCount:id==='mahjong'?module.levels.length:module.stages.length;
    assert.equal(count,c.stages,id);
    assert.equal(typeof module.createGame,'function',id);
    const chapters=Array.from({length:5},(_,i)=>chapterName(id,i,en=>en));
    assert.equal(new Set(chapters).size,5,id);
    const names=module.items.en;
    assert.equal(names.length,3,id);assert.equal(new Set(names).size,3,id);
    assert.equal(loadouts[id].length,names.length,id);
    assert.equal(new Set(loadouts[id].map(([key])=>key)).size,3,id);
    for(const text of [chestNames[id],...chapters,...names,...loadouts[id].flat()]){
      assert.equal(typeof text,'string',id);assert.match(text,/[a-z]/i,id);
      assert.doesNotMatch(text,/[\u3400-\u9fff]/u,id);
    }
  }
});

test('The homepage, catalogue, structured data and English game entries agree',async()=>{
  const games=catalogue.map(g=>'/'+filename(g));
  for(const file of ['index.html','games.html']){
    const html=await read(file);
    const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const list=schema['@graph'].find(node=>node['@type']==='ItemList');
    assert.equal(list.numberOfItems,catalogue.length);
    assert.deepEqual(list.itemListElement.map(it=>new URL(it.url).pathname),games);
    const cards=[...html.matchAll(/<a [^>]*href="([^"]+)" aria-label="Play [^"]+">/g)];
    assert.deepEqual(cards.map(it=>it[1]),games);
    assert.ok(html.includes('lang="en"'));
    assert.doesNotMatch(html,/href="\/games\/|40 levels|location.replace|[\u3400-\u9fff]/u);
  }
  for(const file of ['','games.html','guides.html','topics.html'])assert.ok(map.includes('<loc>'+origin+file+'</loc>'));
  assert.doesNotMatch(map+summary,/zupilo\.net\/games\//);
});

test('Every indexed page and its local navigation and media references exist',async()=>{
  const checked=new Set();
  for(const entry of map.matchAll(/<loc>(.*?)<\/loc>/g)){
    const route=new URL(entry[1]);
    const file=route.pathname.slice(1)||'index.html';
    const page=await read(file);
    assert.ok(page.includes('rel="canonical" href="'+entry[1]+'"'),file);
    for(const ref of page.matchAll(/(?:href|src)="([^"]+)"/g)){
      const dest=new URL(ref[1],route);
      if(dest.origin!==route.origin||checked.has(dest.pathname))continue;
      checked.add(dest.pathname);
      await read(dest.pathname.slice(1)||'index.html');
    }
  }
});

test('Old language bookmarks route to English and preserve campaign parameters',async()=>{
  for(const g of catalogue){
    const files=[filename(g,true)];
    for(const file of files){
      const source=await read(file);
      assert.doesNotMatch(source,/navigator.language|[\u3400-\u9fff]/u);
      assert.ok(source.includes('location.replace("'+filename(g)+'"+location.search+location.hash)'));
    }
  }
});

test('Detail links, rendered answers and discovery metadata identify the same game',async()=>{
  const library=await read('games.html'),manifest=JSON.parse(await read('api/v1/games.json'));
  assert.equal(manifest.length,catalogue.length);
  for(const game of catalogue){
    const html=await read(filename(game)),url=origin+filename(game);
    const data=manifest.find(g=>g.slug===game.slug);
    assert.equal(data.details,url+'#details');
    assert.equal(data.levels,50);
    assert.ok(library.includes('href="/'+filename(game)+'#details"'));
    assert.ok(html.includes('href="./" class="detail-home"'));
    assert.ok(html.includes('href="#comments"'));
    assert.ok(html.includes('id="comments"'));
    assert.ok(html.includes('id="how-to-play"'));
    assert.ok(html.includes('id="details"'));
    assert.ok(summary.includes(url+'#details'));
    assert.doesNotMatch(html,/aggregateRating|reviewRating|\\n\s*<h3>/);
    const [entity,page]=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(match=>JSON.parse(match[1]));
    assert.equal(page.mainEntity['@id'],entity['@id']);
    assert.equal(page.url,url);
    assert.equal(page.hasPart['@type'],'FAQPage');
    assert.equal(page.breadcrumb.itemListElement.at(-1).item,url);
    for(const q of page.hasPart.mainEntity){
      assert.ok(html.includes('<h3>'+q.name+'</h3><p>'+q.acceptedAnswer.text+'</p>'));
    }
  }
});
