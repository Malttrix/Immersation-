import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read=(f:string)=>readFileSync(new URL(`../src/${f}`,import.meta.url),'utf8');

test('styles load as base, scenes, essay, before any component',()=>{
  for(const entry of ['main.tsx','studio-preview.tsx']){
    const imports=[...read(entry).matchAll(/^import\s.*?["']([^"']+)["'];?$/gm)].map(m=>m[1]);
    assert.deepEqual(imports.slice(0,3),['./index.css','./scenes.css','./essay.css'],entry);
  }
  assert.doesNotMatch(read('App.tsx'),/import ["'].*\.css["']/);
});
test('the general ridge size can never override a placed ridge',()=>{
  assert.match(read('index.css'),/:where\(\.ink-ridge\)\s*\{[^}]*height: 100%/);
});
