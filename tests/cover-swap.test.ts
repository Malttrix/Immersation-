import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('a cover that arrives after the first draw replaces the drawn stand-in',()=>{
  const source=readFileSync(new URL('../src/components/HomeView.tsx',import.meta.url),'utf8');
  assert.match(source,/failed = !article\.cover \|\| broken === article\.cover/);
  assert.doesNotMatch(source,/useState\(!article\.cover\)/);
});
