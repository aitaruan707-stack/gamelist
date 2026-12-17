import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {catalogue,filename} from '../scripts/pages.mjs';
import {FEATURED} from '../scripts/content.featured.mjs';
import {strategyGuides} from '../scripts/content.strategy.mjs';
import {groups} from '../scripts/library.mjs';
import {createGame as flight} from '../games/puffin.mjs';

const read=file=>readFile(new URL('../'+file,import.meta.url),'utf8');
const origin='https://'+JSON.parse(await read('site.json')).domain;
const guides=[...FEATURED.filter(a=>a.gameId), ...strategyGuides(catalogue)];
const article=id=>guides.find(a=>a.gameId===id);

test('Every game, genre, article and discovery feed link to the same playable title',async()=>{
  const feeds=await Promise.all(['rss.xml','sitemap.xml','llms.txt'].map(read));
  const index=await read('topics/game-strategy.html');
  assert.equal(guides.length,catalogue.length);
  for(const game of catalogue){
    const guide=article(game.id);
    const path='guides/'+guide.slug+'.html';
    const url=origin+'/'+path;
    const genre=Object.keys(groups).find(k=>groups[k].includes(game.id));
    const category=await read('collections/'+genre.toLowerCase()+'.html');
    const play=await read(filename(game));
    const html=await read(path);
    const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
    const data=graph.find(n=>n['@type']==='Article');
    assert.equal(data.about.url,origin+'/'+filename(game));
    assert.equal(data.about['@id'],data.about.url+'#game');
    assert.ok(html.includes('href="/'+filename(game)+'"'));
    assert.ok(play.includes('href="'+path+'"') && play.includes('"relatedLink":"'+url+'"'));
    for(const listing of [category,index])assert.ok(listing.includes('href="/'+path+'"'),path);
    for(const feed of feeds)assert.ok(feed.includes(url),path);
    assert.ok(feeds[1].includes('<loc>'+url+'</loc><lastmod>'+data.dateModified+'</lastmod><image:image><image:loc>'+data.image+'</image:loc>'));
    if(guide.updated)assert.equal(data.image,origin+'/assets/plays/'+game.id+'.webp');
  }
});

test('Flying the published route through the first ten gates matches both count lists',()=>{
  const {answer,takeaways}=article('puffin');
  const choices=answer.match(/\b(left|right)\b/g);
  const game=flight({level:1,hud(){},gauges(){},toast(){},sound(){},lose(){assert.fail()},win(){}});
  game.resize(390,844);
  assert.equal(choices.length,10);
  const counts=choices.map((direction,index)=>{
    const gate=game.state().upcoming[0].lanes[Number(direction==='right')];
    game.pointer('down',...game.screenPoint(gate.x,450));
    for(let i=0;i<300 && game.state().index===index;i++)game.update(1/60);
    assert.equal(game.state().index,index+1);
    return game.state().flock;
  });
  assert.deepEqual(counts,takeaways.slice(0,2).join(' ').match(/\d+/g).map(Number));
  assert.ok(answer.includes(counts.at(-1)+' birds home'));
});

test('Worked examples use current campaign rules and rhythm sequence',async()=>{
  const stage=async id=>(await import('../games/'+id+'.mjs')).stages[0];
  const song=await stage('idol');
  const sequence=article('idol').sections[1][1][0].split('Read the first four as ')[1].match(/\b[ASD]\b/g).join('');
  assert.equal(song.notes.map(n=>'ASD'[n.lane]).join(''),sequence);
  assert.deepEqual(song.request,{dress:3,extra:2,color:'#a366ed'});
  assert.equal(song.bpm,91);
  assert.deepEqual((await stage('stamp')).recipe,[1,0]);
  const examples={
    sunbay:{goal:120,gold:29},hoard:{count:35,capacity:14,gold:24},fishing:{target:110,budget:4},
    puffin:{goal:31},wild:{berries:6},slice:{orders:5,gold:17},tide:{quota:3,damage:6},
    moto:{name:'Sunset Run',gold:22},prism:{columns:3,slots:4}
  };
  for(const [id,fields] of Object.entries(examples)){
    const opening=await stage(id);
    for(const [key,value] of Object.entries(fields))assert.equal(opening[key],value,id+' '+key);
  }
});
