import test from 'node:test';
import assert from 'node:assert/strict';
import {stages,solve} from '../games/stamp.mjs';

// Sample the final ink directly from stencil geometry, independently of the solver.
function covers(shape,x,y){
  if(shape.length===3)return Math.hypot(x-shape[0],y-shape[1])<=shape[2];
  let crossings=0;
  for(let i=0;i<shape.length;i+=2){
    const j=(i+2)%shape.length,a=shape[i+1],b=shape[j+1];
    if((a>y)!==(b>y)&&x<shape[i]+(y-a)*(shape[j]-shape[i])/(b-a))crossings++;
  }
  return crossings%2===1;
}

function inkAt({recipe,strip,layers,n},x,y){
  const underTape=strip?.some(p=>covers(p,x,y));
  let masked=false;
  // Read from the top so a stamp hidden by a later layer gets no credit.
  for(let i=recipe.length-1;i>=0;i--){
    const k=recipe[i];
    if(k===n)masked=!masked;
    else if(!(masked&&underTape)&&layers[k].some(p=>covers(p,x,y)))return k;
  }
  return -1;
}

test('All 50 postcards show every ink color and need a deliberate stacking order',()=>{
  assert.equal(stages.length,50);
  for(const s of stages){
    const seen=new Set(),name='Level '+s.level+' '+s.title;
    for(let y=.5;y<100;y++)for(let x=.5;x<100;x++)seen.add(inkAt(s,x,y));
    assert.equal(new Set(s.colors).size,s.n,name);
    for(let k=0;k<s.n;k++)assert.ok(seen.has(k),name+' hides stamp '+(k+1));
    assert.deepEqual(solve(s,s.recipe),[],name);
    const reversed=s.recipe.filter(k=>k!==s.n).reverse();
    if(!s.strip)assert.equal(solve(s,reversed),null,name+' accepts the reversed print');
    else{
      // Moving the strip must not make every color order interchangeable.
      for(let start=0;start<=s.n;start++)for(let end=start;end<=s.n;end++){
        const trial=reversed.slice();
        trial.splice(start,0,s.n);trial.splice(end+1,0,s.n);
        assert.equal(solve(s,trial),null,name+' accepts the reversed inks with tape');
      }
    }
  }
});

test('Every taped design needs ink under the mask before peeling',()=>{
  for(const s of stages.slice(20)){
    assert.ok(s.strip,'Missing tape on level '+s.level);
    assert.equal(s.recipe.filter(k=>k===s.n).length,2);
    // An immediate peel followed by ANY successful order would make the tape optional.
    assert.equal(solve(s,[s.n,s.n]),null,'Ineffective tape on level '+s.level);
  }
});

test('Little fox has two eyes, a nose, a mouth and contrasting cheeks in level 2',()=>{
  const fox=stages[1],at=(x,y)=>inkAt(fox,x,y);
  assert.equal(fox.title,'Little fox');
  const face=at(50,42),cheek=at(25,65),eye=at(32,49);
  assert.ok([face,cheek,eye].every(k=>k>=0));
  assert.equal(new Set([face,cheek,eye]).size,3);
  assert.equal(at(68,49),eye);
  assert.equal(at(50,65),eye);
  for(const x of [45,55])assert.equal(at(x,77),eye);
  assert.equal(at(75,65),cheek);
});
