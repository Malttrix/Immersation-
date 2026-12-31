import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createApp } from '../server/app';
import { cleanEvent } from '../server/site-events';
import { buildSitemap, STATIC_PATHS } from '../server/sitemap';
import { articleIsPublic } from '../src/lib/article-studio';

const now = Date.parse('2026-12-31T12:00:00Z');
const rows = [
  { id:'a', slug:'small-enough', status:'Published', created_at:'2026-12-31T00:00:00Z' },
  { id:'b', slug:'draft-essay', status:'Draft' },
  { id:'c', slug:'later', status:'Scheduled', scheduledDate:'2027-01-05 09:00' },
  { id:'d', slug:'gone', status:'Published', studio:{ archivedAt:'2026-12-01' } },
  { id:'e', slug:'now-due', status:'Scheduled', studio:{ scheduledDate:'2026-12-31 08:00' } },
  { id:'f', slug:'old & odd', published:true },
];
async function serve(env: any, db: any, run: (base: string) => Promise<void>) {
  const server = createApp({ env: { NODE_ENV:'test', ...env }, db }).listen(0,'127.0.0.1');
  await new Promise<void>(r => server.once('listening', r));
  try { await run(`http://127.0.0.1:${(server.address() as any).port}`); } finally { await new Promise<void>(r => server.close(() => r())); }
}

test('sitemap lists every public essay and nothing else', () => {
  const body = buildSitemap(rows, now);
  const slugs = [...body.matchAll(/\/articles\/([^<]+)</g)].map(m => decodeURIComponent(m[1]));
  assert.deepEqual(slugs, rows.filter(r => articleIsPublic(r, now)).map(r => r.slug));
  assert.deepEqual(slugs, ['small-enough','now-due','old & odd']);
  for (const p of STATIC_PATHS) assert.ok(body.includes(`<loc>https://immersation.com${p}</loc>`));
  assert.match(body, /<lastmod>2026-12-31<\/lastmod>/);
});
test('sitemap is served from the database, and a static copy cannot shadow it', async () => {
  assert.equal(existsSync('public/sitemap.xml'), false);
  const rewrites = JSON.parse(readFileSync('vercel.json','utf8')).rewrites;
  assert.equal(rewrites.find((r: any) => r.source === '/sitemap.xml').destination, '/api/index');
  const db = { from: () => ({ select: async () => ({ data: rows, error: null }) }) };
  await serve({}, db, async base => {
    const r = await fetch(base + '/sitemap.xml');
    assert.equal(r.status, 200); assert.match(r.headers.get('content-type')!, /xml/); assert.match(await r.text(), /small-enough/);
  });
  await serve({}, { from: () => ({ select: async () => ({ data: null, error: { code:'x' } }) }) }, async base => assert.equal((await fetch(base + '/sitemap.xml')).status, 503));
});
test('events keep only allowed, non-personal fields', () => {
  assert.equal(cleanEvent({ name:'anything', path:'/' }), null);
  assert.equal(cleanEvent({ name:'page_view', path:'https://x' }), null);
  assert.deepEqual(cleanEvent({ name:'essay_open', path:'/articles/a', item:'reader@example.com', email:'reader@example.com', viewport:'mobile', lang:'zh', source:'home_lead' }),
    { name:'essay_open', path:'/articles/a', source:'home_lead', item:null, viewport:'mobile', lang:'zh' });
});
test('events are stored, respect opt-out signals and never fail a page', async () => {
  const stored: any[] = [];
  const db = { from: () => ({ insert: async (row: any) => { stored.push(row); return { error: stored.length > 1 ? { code:'42P01' } : null }; } }) };
  const post = (base: string, headers = {}) => fetch(base + '/api/events', { method:'POST', headers:{ 'content-type':'application/json', ...headers }, body: JSON.stringify({ name:'page_view', path:'/' }) });
  await serve({}, db, async base => {
    assert.equal((await post(base)).status, 204); assert.equal(stored.length, 1);
    assert.equal((await post(base, { 'sec-gpc':'1' })).status, 204); assert.equal(stored.length, 1);
    assert.equal((await post(base)).status, 204);
    assert.equal((await fetch(base + '/api/admin/site-events')).status, 401);
  });
});
test('nothing is on sale unless it is listed', async () => {
  const product = { id:'longevity-reset', title:{ en:'T' }, description:{ en:'D' }, price:19, currency:'usd', active:true };
  const q: any = { select: () => q, eq: () => q, not: async () => ({ data:[product], error:null }) };
  await serve({}, { from: () => q }, async base => assert.equal((await (await fetch(base + '/api/products')).json()).products[0].on_sale, false));
  await serve({ SALES_OPEN_PRODUCTS:' longevity-reset ' }, { from: () => q }, async base => assert.equal((await (await fetch(base + '/api/products')).json()).products[0].on_sale, true));
});
