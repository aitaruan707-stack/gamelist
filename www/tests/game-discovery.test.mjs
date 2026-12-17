import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {catalogue,filename,renderPages} from '../scripts/pages.mjs';
import {coverPath} from '../scripts/game-art.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=(path,folder=root)=>readFile(join(folder,path),'utf8');
const {domain,name}=JSON.parse(await read('site.json'));
const base='https://'+domain+'/';
const schema=html=>[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m=>JSON.parse(m[1]));
const locations=xml=>[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const links=md=>[...md.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map(m=>m[1]);

// Read the actual WebP header independently of the metadata declared in the HTML.
async function dimensions(file){
  const data=await readFile(join(root,file));
  assert.equal(data.toString('ascii',8,12),'WEBP');
  switch(data.toString('ascii',12,16)){
    case 'VP8X':return [data.readUIntLE(24,3)+1,data.readUIntLE(27,3)+1];
    case 'VP8 ':return [data.readUInt16LE(26)&0x3fff,data.readUInt16LE(28)&0x3fff];
    case 'VP8L':return [(data.readUInt32LE(21)&0x3fff)+1,((data.readUInt32LE(21)>>>14)&0x3fff)+1];
    default:assert.fail('Unexpected WebP header in '+file);
  }
}
test('Game pages, catalog, share cards and sitemap all identify the same game and real cover',async()=>{
  const manifest=JSON.parse(await read('api/v1/games.json'));
  const xml=await read('sitemap.xml');
  const altTexts=new Set(),titles=new Set(),descriptions=new Set();
  assert.match(xml,/xmlns:image="http:\/\/www.google.com\/schemas\/sitemap-image\/1.1"/);
  for(const g of catalogue){
    const url=base+filename(g),cover=coverPath(g.id),image=base+cover;
    const entry=manifest.find(game=>game.url===url);
    const html=await read(filename(g)),[game,page]=schema(html);
    const tags=Object.fromEntries([...html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)">/g)].map(m=>[m[1],m[2]]));
    const title=html.match(/<title>(.*?)<\/title>/)[1];
    assert.equal(title.replaceAll('&amp;','&'),g.en.name+' – '+g.en.title+' | '+name);
    assert.equal(entry.description,game.description);
    assert.equal(tags.description,game.description);
    assert.equal(tags['og:url'],entry.url);
    assert.equal(tags['og:site_name'],name);
    assert.equal(tags['og:image:type'],'image/webp');
    assert.equal(game.publisher['@id'],base+'#organization');
    assert.equal(game.mainEntityOfPage['@id'],page['@id']);
    assert.equal(game.image,image);
    const screenshot='assets/plays/'+g.id+'.webp';
    assert.equal(game.screenshot,base+screenshot);
    assert.ok(html.includes('src="'+screenshot+'"'));
    assert.equal(entry.image,image);
    assert.ok(xml.includes('<loc>'+url+'</loc><image:image><image:loc>'+image+'</image:loc>'));
    const [width,height]=await dimensions(cover);
    assert.equal(tags['og:image:width'],String(width));
    assert.equal(tags['og:image:height'],String(height));
    const alt=tags['og:image:alt'];
    assert.ok(alt&&alt!==entry.name);
    assert.deepEqual(page.primaryImageOfPage,{'@type':'ImageObject',url:image,width,height,description:alt});
    for(const prefix of ['og:','twitter:']){
      assert.equal(tags[prefix+'title'],title);
      assert.equal(tags[prefix+'description'],game.description);
      assert.equal(tags[prefix+'image'],image);
      assert.equal(tags[prefix+'image:alt'],alt);
    }
    titles.add(title);
    descriptions.add(game.description);
    altTexts.add(alt);
  }
  for(const distinct of [titles,descriptions,altTexts])assert.equal(distinct.size,catalogue.length);
});

test('The reading list covers each canonical page once and links to every game detail section',async()=>{
  const md=await read('llms.txt'),urls=locations(await read('sitemap.xml'));
  const listed=links(md);
  assert.match(md,/^## Featured guides$/m);
  assert.equal(urls.filter(url=>url.startsWith(base+'guides/')).length,33);
  assert.equal(urls.filter(url=>url.startsWith(base+'topics/')).length,5);
  assert.equal(new Set(urls).size,urls.length);
  assert.equal(new Set(listed).size,listed.length);
  const expected=[...urls,...catalogue.map(g=>base+filename(g)+'#details'),
    base+'api/v1/games.json',base+'sitemap.xml',base+'rss.xml'];
  assert.deepEqual(listed.sort(),expected.sort());
  for(const url of urls){
    assert.ok(url.startsWith(base));
    assert.doesNotMatch(url,/[?#]|404\.html|-zh\.html|index\.html/);
    const html=await read(url.slice(base.length)||'index.html');
    assert.ok(html.includes('rel="canonical" href="'+url+'"'),url);
    assert.doesNotMatch(html,/<meta name="robots" content="[^"]*noindex/);
  }
});

test('Standalone discovery stays under the deployment path without portal-only links',async t=>{
  const folder=await mkdtemp(join(tmpdir(),'zupilo-game-'));
  t.after(()=>rm(folder,{recursive:true,force:true}));
  await mkdir(join(folder,'api/v1'),{recursive:true});
  const deployment='https://example.org/arcade/';
  for(const g of catalogue.filter(g=>['padel','jelly'].includes(g.id))){
    await renderPages(folder,[g],deployment);
    const url=deployment+filename(g);
    const [game,page]=schema(await read(filename(g),folder));
    assert.equal(game.url,url);
    assert.equal(game.image,deployment+coverPath(g.id));
    assert.equal(game.screenshot,g.id==='jelly'?game.image:undefined);
    assert.equal(game.publisher['@id'],undefined);
    assert.equal(page.isPartOf,undefined);
    assert.equal(page.breadcrumb,undefined);
    assert.deepEqual(locations(await read('sitemap.xml',folder)),[url]);
    assert.deepEqual(links(await read('llms.txt',folder)),[url,url+'#details',deployment+'api/v1/games.json',deployment+'sitemap.xml']);
    assert.ok((await read('robots.txt',folder)).includes('Sitemap: '+deployment+'sitemap.xml'));
    assert.ok((await read('index.html',folder)).includes('rel="canonical" href="'+url+'"'));
  }
});
