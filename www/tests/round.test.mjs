import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summary,performanceText,chapterName} from '../core/round.mjs';
const zh=(_,v)=>v,en=v=>v;
test('Reports reflect the actual run and separate area information from three-star rules',()=>{
  const s={goal:3,cuts:2,assist:0,evenness:41,level:2};
  assert.match(performanceText('jelly',s,3,zh)[0],/均匀度 41%/);
  assert.match(performanceText('jelly',s,3,zh)[1],/独立/);
  assert.doesNotMatch(performanceText('jelly',{...s,level:7},3,zh)[0],/均匀度/);
  assert.match(performanceText('mahjong',{seconds:82,bestCombo:14,duration:205},2,en)[0],/×14/);
  const report=summary({id:'defense',state:{hp:33,defeats:22},score:1278,best:1755,amount:22,stars:1,tr:zh});
  assert.match(report,/33\/100/);
  assert.match(report,/至少 90 点/);
  assert.match(report,/\+22/);
  assert.match(report,/1,755/);
  assert.equal((report.match(/class="dim"/g)||[]).length,2);
});
test('All ten-level chapters have bilingual titles',()=>{
  for(const id of ['jelly','mahjong','defense'])for(let i=0;i<5;i++){
    assert.match(chapterName(id,i,zh),/[\u4e00-\u9fff]/);
    assert.match(chapterName(id,i,en),/^[A-Z]/);
  }
});

test('Flight result shows one target gap, one score and the actual award',()=>{
  const html=summary({id:'puffin',state:{flock:34,goal:37},level:4,score:2330,best:2330,amount:26,stars:2,tr:en});
  assert.match(html,/34 birds home/);assert.match(html,/3 more for three stars/);
  assert.equal(html.match(/2,330/g).length,1);
  assert.match(html,/\+26/);
  assert.equal(html.match(/class="dim"/g).length,1);
});
