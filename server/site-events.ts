import type { Express, RequestHandler } from 'express';
import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * First-party, cookieless measurement. Only the fields below are ever stored:
 * no IP address, user agent, email, account id or full referrer.
 */
export const EVENT_NAMES = ['page_view','essay_open','essay_read','book_card_click','product_view','sample_open','checkout_start','newsletter_signup','support_view','cta_click'] as const;
const VIEWPORTS = ['mobile','tablet','desktop'];
const token = (value: unknown, max: number) => typeof value === 'string' && value.length <= max && /^[\p{L}\p{N}_./-]+$/u.test(value) && !value.includes('@') ? value : null;

export function cleanEvent(body: any) {
  if (!body || typeof body !== 'object' || !EVENT_NAMES.includes(body.name)) return null;
  const path = token(body.path, 200);
  if (!path || !path.startsWith('/')) return null;
  return {
    name: body.name as string, path,
    source: token(body.source, 60), item: token(body.item, 160),
    viewport: VIEWPORTS.includes(body.viewport) ? body.viewport as string : null,
    lang: body.lang === 'zh' ? 'zh' : 'en',
  };
}

/** Server-side facts (payment, delivery). Failures are logged and never affect the customer. */
export async function recordServerEvent(db: SupabaseClient | null, name: 'purchase_confirmed' | 'delivery_opened' | 'delivery_failed', item: string) {
  try {
    const { error } = await db!.from('site_events').insert({ name, path: '/api', item: token(item, 160), source: 'server', viewport: null, lang: 'en' });
    if (error) console.error('Site event not stored', { code: error.code });
  } catch { console.error('Site event not stored'); }
}

export function mountSiteEvents(app: Express, db: SupabaseClient | null, requireAdmin: RequestHandler) {
  // Per-instance ceiling. It protects the table from a runaway client, and needs no visitor identifier.
  let windowStart = 0, count = 0;
  app.post('/api/events', async (req, res) => {
    const event = cleanEvent(req.body);
    if (!event) return res.status(400).json({ success: false, code: 'INVALID_EVENT', message: 'Invalid event.' });
    if (req.headers['sec-gpc'] === '1' || req.headers.dnt === '1') return res.status(204).end();
    const now = Date.now();
    if (now - windowStart > 60000) { windowStart = now; count = 0; }
    if (++count > 600 || !db) return res.status(204).end();
    try {
      const { error } = await db.from('site_events').insert(event);
      if (error) console.error('Site event not stored', { code: error.code });
    } catch { console.error('Site event not stored'); }
    return res.status(204).end(); // Measurement must never break a page.
  });
  app.get('/api/admin/site-events', requireAdmin, async (_req, res) => {
    if (!db) return res.status(503).json({ success: false, message: 'Analytics storage is unavailable.' });
    const { data, error } = await db.rpc('site_events_summary', { p_days: 30 });
    if (error) return res.status(503).json({ success: false, message: 'Analytics storage is not set up. Run the site_events migration.' });
    return res.json({ days: 30, rows: data || [] });
  });
}
