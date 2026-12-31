import type { Express } from 'express';
import type { SupabaseClient } from '@supabase/supabase-js';

const ORIGIN = 'https://immersation.com';
export const STATIC_PATHS = ['/','/articles','/editorial-intelligence','/pillars','/pillars/mindfulness-health-longevity','/pillars/ai-automation','/pillars/wealth-cognition','/products','/newsletter','/about-us','/support','/privacy-policy','/terms-of-use'];
const xml = (value: string) => value.replace(/[<>&'"]/g, c => ({ '<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;' }[c]!));

// Same visibility rule as articleIsPublic in src/lib/article-studio.ts. Kept local because browser
// modules use extensionless imports, which Vercel's Node functions cannot resolve.
function publicArticle(raw: any, now: number) {
  const a = { ...raw, ...raw?.studio };
  const status = String(a.status || (a.published === false ? 'draft' : 'published')).toLowerCase();
  if (a.archivedAt) return null;
  if (status === 'published') return a;
  if (status !== 'scheduled' || !a.scheduledDate) return null;
  const when = String(a.scheduledDate);
  const at = Date.parse(/[zZ]|[+-]\d{2}:\d{2}$/.test(when) ? when : `${when.replace(' ', 'T')}+08:00`);
  return at <= now ? a : null;
}

export function buildSitemap(rows: any[], now = Date.now()) {
  const seen = new Set<string>();
  const articles = rows.map(row => publicArticle(row, now)).filter(Boolean).flatMap(a => {
    const slug = a.slug || a.id;
    if (!slug || seen.has(slug)) return [];
    seen.add(slug);
    const stamp = [a.updatedAt, a.updated_at, a.created_at, a.date?.en].map(v => Date.parse(v || '')).find(v => Number.isFinite(v) && v <= now);
    return [{ loc: `${ORIGIN}/articles/${encodeURIComponent(slug)}`, lastmod: stamp ? new Date(stamp).toISOString().slice(0,10) : '' }];
  });
  const urls = [...STATIC_PATHS.map(p => ({ loc: ORIGIN + p, lastmod: '' })), ...articles];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${xml(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
}

export function mountSitemap(app: Express, db: SupabaseClient | null) {
  app.get(['/sitemap.xml','/api/sitemap.xml'], async (_req, res) => {
    let rows: any[] | null = null;
    try {
      if (db) { const result = await db.from('articles').select('*'); if (!result.error) rows = result.data; }
    } catch { /* answered below */ }
    // A temporary 503 keeps a search engine's last good copy; a short list would drop the essays.
    if (!rows) return res.status(503).set('Retry-After','600').type('text/plain').send('Sitemap temporarily unavailable.');
    return res.set('Cache-Control','public, max-age=0, s-maxage=3600, stale-while-revalidate=86400').type('application/xml').send(buildSitemap(rows));
  });
}
