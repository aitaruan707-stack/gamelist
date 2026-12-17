import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogue,filename } from '../scripts/pages.mjs';
import { groups } from '../scripts/library.mjs';

const read = path => readFile(new URL('..'+path,import.meta.url),'utf8');
const {domain, publisher} = JSON.parse(await read('/site.json'));
const base = 'https://'+domain;
const urls = [...(await read('/sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const paths = urls.map(url=>new URL(url).pathname);
const getPage = path => read(path==='/'?'/index.html':path);
const graph = html => JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
const tags = html => Object.fromEntries([...html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)">/g)].map(m=>[m[1],m[2]]));
const names = new Set(catalogue.map(g=>'/'+filename(g)));

test('All indexed pages and ads.txt identify the configured AdSense publisher',async()=>{
  assert.match(publisher,/^ca-pub-[0-9]{16}$/);
  assert.equal((await read('/ads.txt')).trim(), 'google.com, '+publisher.slice(3)+', DIRECT, f08c47fec0942fa0');
  for(const path of paths) {
    const head = (await getPage(path)).split('</head>')[0];
    assert.equal(tags(head)['google-adsense-account'], publisher, path);
    assert.equal(head.split('name="google-adsense-account"').length, 2, path);
  }
});

test('Every genre presents its games, how-to links and first moves in the same order as its structured list',async()=>{
  const home = await getPage('/');
  const listed = [];
  for (const [label,ids] of Object.entries(groups)) {
    const path = '/collections/'+label.toLowerCase()+'.html';
    assert.ok(paths.includes(path) && home.includes('href="'+path+'"'),path);
    const html = await getPage(path);
    const list = graph(html).find(n=>n['@type']==='ItemList');
    assert.equal(list.numberOfItems,ids.length);
    const rows = [...html.matchAll(/<li>\s*<a class="game-frame".*?<\/li>/gs)];
    assert.equal(rows.length,ids.length);
    ids.forEach((id,i)=>{
      const game = catalogue.find(g=>g.id===id);
      const url = '/'+filename(game);
      const row = rows[i][0];
      assert.ok(row.includes('href="'+url+'"') && row.includes('href="'+url+'#details"'));
      assert.ok(row.includes('/assets/plays/'+id+'.webp') && row.includes(game.en.name));
      assert.doesNotMatch(row,/undefined|\[object Object\]/);
      assert.equal(list.itemListElement[i].url,base+url);
      assert.equal(list.itemListElement[i].position,i+1);
      assert.equal(list.itemListElement[i].item['@id'],base+url+'#game');
      listed.push(url);
    });
  }
  assert.deepEqual(listed.sort(),[...names].sort());
});

test('Indexable pages have distinct titles, one static h1, canonical URLs and matching share cards',async()=>{
  const descriptions = new Set(), titles = new Set();
  for(const path of paths) {
    const html = await getPage(path);
    const meta = tags(html);
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path);
    assert.ok(html.includes('<link rel="canonical" href="'+base+path+'">'),path);
    assert.equal(meta['og:url'],base+path);
    assert.equal(meta['twitter:description'],meta.description);
    assert.equal(meta['og:description'],meta.description);
    assert.equal(meta['twitter:image'],meta['og:image']);
    assert.ok(meta['og:image:alt'] && meta['twitter:image:alt']===meta['og:image:alt'],path);
    assert.ok(!titles.has(title)&&!descriptions.has(meta.description),path);
    descriptions.add(meta.description);
    titles.add(title);
    if(names.has(path)) continue;
    const data = graph(html);
    const page = data.find(n=>n['@id']===base+path+'#webpage');
    assert.equal(page.primaryImageOfPage.url,meta['og:image'],path);
    assert.equal(page.url,base+path);
    if(page.mainEntity)assert.ok(data.some(n=>n['@id']===page.mainEntity['@id']),path);
    if(path.startsWith('/guides/')){
      const article = data.find(n=>n['@type']==='Article');
      assert.equal(article['@id'],page.mainEntity['@id']);
      assert.equal(article.mainEntityOfPage['@id'],page['@id']);
      assert.ok(html.includes('<time datetime="'+article.dateModified+'">'));
      const unescape = s=>s.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>');
      const answer=html.match(/id="quick-answer"[^>]*><p[^>]*>[^<]*<\/p><p>(.*?)<\/p>/s);
      assert.equal(unescape(answer[1]),article.abstract,path);
      for(const source of article.citation) assert.ok(unescape(html).includes('href="'+source+'"'),source);
    }
  }
});
