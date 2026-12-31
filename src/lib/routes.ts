/** One table for every public address, so typed URLs, links and in-app navigation agree. */
export const VIEW_PATHS = {
  home: "/",
  about: "/about-us",
  privacy: "/privacy-policy",
  terms: "/terms-of-use",
  support: "/support",
  newsletter: "/newsletter",
  articles: "/articles",
  pillars: "/pillars",
  "pillar-mindfulness": "/pillars/mindfulness-health-longevity",
  "pillar-ai": "/pillars/ai-automation",
  "pillar-wealth": "/pillars/wealth-cognition",
  "digital-publishing": "/products/digital-publishing",
  "ai-toolkits": "/products/ai-toolkits",
  "audio-experiences": "/products/audio-experiences",
  "wealth-frameworks": "/products/wealth-frameworks",
  "editorial-intelligence": "/editorial-intelligence",
  "reading-room": "/reading-room",
  "listening-room": "/listening-room",
  admin: "/admin",
} as const;

export type View = keyof typeof VIEW_PATHS;
export interface Location { view: View; slug: string | null; section: string | null; path: string }

/** Older or shorter addresses that must keep working when typed. */
const ALIASES: Record<string, string> = {
  "/about": "/about-us",
  "/privacy": "/privacy-policy",
  "/terms": "/terms-of-use",
  "/contact": "/support",
  "/help": "/support",
  "/products": "/products/digital-publishing",
  "/digital-publishing": "/products/digital-publishing",
  "/ai-toolkits": "/products/ai-toolkits",
  "/audio-experiences": "/products/audio-experiences",
  "/wealth-frameworks": "/products/wealth-frameworks",
  "/mindfulness-health-longevity": "/pillars/mindfulness-health-longevity",
  "/ai-automation": "/pillars/ai-automation",
  "/wealth-cognition": "/pillars/wealth-cognition",
  "/home": "/",
};
/** Addresses that open one section of a longer page and keep their own URL. */
const SECTIONS: Record<string, { view: View; section: string }> = {
  "/disclaimer": { view: "terms", section: "term-4" },
  "/refund-policy": { view: "terms", section: "term-10" },
};
const BY_PATH = new Map(Object.entries(VIEW_PATHS).map(([view, path]) => [path as string, view as View]));

export const pathForView = (view: View, slug?: string | null) =>
  view === "articles" && slug ? `/articles/${encodeURIComponent(slug)}` : VIEW_PATHS[view] ?? "/";

const decode = (value: string) => { try { return decodeURIComponent(value); } catch { return value; } };

export function resolvePath(input: string): Location {
  let path = input.split(/[?#]/)[0].toLowerCase();
  if (!path.startsWith("/")) path = "/" + path;
  if (path.length > 1) path = path.replace(/\/+$/, "") || "/";
  path = ALIASES[path] ?? path;
  if (path.startsWith("/articles/")) {
    const slug = decode(path.slice("/articles/".length));
    return { view: "articles", slug, section: null, path: pathForView("articles", slug) };
  }
  if (SECTIONS[path]) return { ...SECTIONS[path], slug: null, path };
  const view = BY_PATH.get(path);
  return view ? { view, slug: null, section: null, path } : { view: "home", slug: null, section: null, path: "/" };
}

/** True when the browser should handle the click itself (new tab, download, another site). */
export function browserShouldHandle(event: { defaultPrevented: boolean; button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }) {
  return event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}
