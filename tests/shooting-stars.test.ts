import assert from 'node:assert/strict';
import test from 'node:test';
import { shootingStars } from '../src/components/fx/InkLandscape';

test('shooting stars keep coming, stay dim enough and leave room for quiet moments',()=>{
  let seen=0;const samples=600;
  for(let i=0;i<samples;i++){
    const s=shootingStars(i*.1,1.6);let live=0;
    for(let k=0;k<10;k++){const [,y,len,b]=s.slice(k*4,k*4+4);if(b>0){live++;assert.ok(b<=1&&len<=.341&&y<1.2);}}
    seen+=live;
  }
  assert.ok(seen/samples>2&&seen/samples<8,`average ${seen/samples}`);
});
