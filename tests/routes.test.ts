import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { VIEW_PATHS, resolvePath, pathForView, browserShouldHandle } from '../src/lib/routes';
import { navigationLinks, footerContent } from '../src/data';
import { STATIC_PATHS } from '../server/sitemap';

test('every page address opens its own page when typed', () => {
  for (const [view, path] of Object.entries(VIEW_PATHS)) { assert.equal(resolvePath(path).view, view); assert.equal(resolvePath(path + '/').view, view); assert.equal(resolvePath(path.toUpperCase()).view, view); }
  assert.deepEqual(resolvePath('/refund-policy'), { view:'terms', slug:null, section:'term-10', path:'/refund-policy' });
  assert.equal(resolvePath('/contact').view, 'support');
  assert.equal(resolvePath('/articles/about-privacy').slug, 'about-privacy');
  assert.equal(resolvePath('/nothing-here').view, 'home');
  assert.equal(resolvePath(pathForView('articles', 'a b')).slug, 'a b');
});
test('menu, footer and sitemap links are root-absolute and lead to a real page', () => {
  const links = [...navigationLinks.flatMap(l => [l.href, ...(l.children || []).map(c => c.href)]), ...footerContent.columns.flatMap(c => c.links.map(l => l.href)), ...STATIC_PATHS];
  for (const href of links) { assert.match(href, /^\//); if (href !== '/') assert.notEqual(resolvePath(href).view, 'home', href); }
});
test('literal links in every view are absolute, in-page, mail or external', () => {
  for (const file of readdirSync('src/components').filter(f => f.endsWith('View.tsx'))) for (const [, href] of readFileSync(`src/components/${file}`, 'utf8').matchAll(/href="([^"]*)"/g)) {
    assert.match(href, /^(\/|#.|mailto:|https:)/, `${file}: ${href}`);
    if (href.startsWith('/')) assert.notEqual(resolvePath(href).view, 'home', `${file}: ${href}`);
  }
});
test('new-tab clicks are left to the browser', () => {
  const plain = { defaultPrevented:false, button:0, metaKey:false, ctrlKey:false, shiftKey:false, altKey:false };
  assert.equal(browserShouldHandle(plain), false);
  for (const change of [{ metaKey:true }, { ctrlKey:true }, { shiftKey:true }, { button:1 }, { defaultPrevented:true }]) assert.equal(browserShouldHandle({ ...plain, ...change }), true);
});
test('no page hides its content before animation or invents social proof', () => {
  for (const file of readdirSync('src/components').filter(f => f.endsWith('.tsx') && f !== 'AdminDashboard.tsx')) {
    const text = readFileSync(`src/components/${file}`, 'utf8');
    assert.doesNotMatch(text, /hidden: \{ opacity: 0/, file);
    assert.doesNotMatch(text, /TRUSTED BY THINKERS|science-backed|onAddToCart\(/i, file);
  }
  assert.doesNotMatch(readFileSync('src/data.ts', 'utf8'), /TRUSTED BY|science-backed|should not be presented as/i);
});
