import { ReactNode, useRef } from "react";
import InkLandscape, { Scene, reducedMotion } from "./InkLandscape";
import Ridge from "./Ridge";
import { useSectionProgress } from "./useScrollFX";
import { VIEW_PATHS, type View } from "../../lib/routes";

type Text = { en: string; zh: string };
interface Hero { scene: Scene; dark?: boolean; parent?: { label: Text; href: string }; title: Text; intro: Text; actions?: { label: Text; href: string }[]; art?: "nodes" | "breath" | "route" }

const pillars = { label: { en: "Pillars", zh: "三大支柱" }, href: "/pillars" };
const editorial = { label: { en: "Editorial", zh: "编辑内容" }, href: "/editorial-intelligence" };

/** One landscape, a different hour and place for each page. */
export const PAGE_HEROES: Partial<Record<View, Hero>> = {
  about: { scene: { time: 0.25, seed: 41, sunX: 0.74, sunY: 0.6, sunR: 0.15 }, title: { en: "About Immersation", zh: "关于 Immersation｜智枢阁" }, intro: { en: "Personal intelligence media, published by Malttrix｜梦萃. We write about the body, the tools and the capital one person has to look after.", zh: "由 Malttrix｜梦萃 出版的个人智能媒体。我们书写一个人需要照看的三件事：身体、工具与资本。" } },
  pillars: { scene: { time: 0.75, seed: 12, sunX: 0.7, sunY: 0.72, sunR: 0.1 }, title: { en: "Three pillars, one system", zh: "三大支柱，一套系统" }, intro: { en: "A steadier body gives you attention. Better tools give you time. Calm judgment about capital lets both add up.", zh: "稳定的身体带来专注，更好的工具带来时间，冷静的资本判断让两者得以累积。" }, actions: [{ label: { en: "Body", zh: "身体" }, href: "/pillars/mindfulness-health-longevity" }, { label: { en: "Tool", zh: "工具" }, href: "/pillars/ai-automation" }, { label: { en: "Capital", zh: "资本" }, href: "/pillars/wealth-cognition" }] },
  "pillar-mindfulness": { scene: { time: 0.1, seed: 5, water: 1, sunX: 0.72, sunY: 0.56, sunR: 0.14 }, art: "breath", parent: pillars, title: { en: "Mindfulness Health & Longevity", zh: "正念健康与长寿管理" }, intro: { en: "Sleep, recovery, stress and attention: the parts of health that decide how the rest of your day goes.", zh: "睡眠、恢复、压力与专注：决定你一天其余部分的那些健康基础。" }, actions: [{ label: { en: "Read the essays", zh: "阅读文章" }, href: "/articles" }] },
  "pillar-ai": { scene: { time: 2.75, seed: 23, sunX: 0.8, sunY: 0.76, sunR: 0.055 }, dark: true, art: "nodes", parent: pillars, title: { en: "AI Automation", zh: "AI 工作流与自动化" }, intro: { en: "Design workflows you can repeat and prompts you can trust, so scattered tasks stop taking your best hours.", zh: "设计可重复的工作流与可信赖的提示词，让零散事务不再占用你最好的时间。" }, actions: [{ label: { en: "Read the essays", zh: "阅读文章" }, href: "/articles" }] },
  "pillar-wealth": { scene: { time: 1, seed: 67, sunX: 0.62, sunY: 0.78, sunR: 0.075 }, art: "route", parent: pillars, title: { en: "Wealth Cognition", zh: "财富认知" }, intro: { en: "Long-term judgment about risk, value and time. Education only, never investment advice.", zh: "关于风险、价值与时间的长期判断。仅供学习，不构成投资建议。" }, actions: [{ label: { en: "Read the essays", zh: "阅读文章" }, href: "/articles" }] },
  articles: { scene: { time: 0.5, seed: 88, mist: 0.12, sunX: 0.78, sunY: 0.62, sunR: 0.1 }, parent: editorial, title: { en: "Articles for the Future Individual", zh: "面向未来个体的深度文章" }, intro: { en: "Structured essays on health and longevity, AI automation and wealth cognition.", zh: "围绕健康与长寿、AI 自动化与财富认知的结构化文章。" }, actions: [{ label: { en: "Browse articles", zh: "浏览文章" }, href: "#latest-archive" }, { label: { en: "Get new essays by email", zh: "邮件订阅新文章" }, href: "/newsletter" }] },
  newsletter: { scene: { time: 3, seed: 31, water: 1, sunX: 0.73, sunY: 0.7, sunR: 0.1 }, dark: true, parent: editorial, title: { en: "Clearer Signals for the Future Individual", zh: "给未来个体的清晰信号" }, intro: { en: "New essays and notes by email. Unsubscribe from any message.", zh: "新文章与札记，通过邮件送达。每封邮件均可退订。" }, actions: [{ label: { en: "Subscribe", zh: "订阅" }, href: "#subscribe-cta-section" }, { label: { en: "Past issues", zh: "往期内容" }, href: "#latest-archive-section" }] },
  "editorial-intelligence": { scene: { time: 0.35, seed: 54, sunX: 0.7, sunY: 0.66, sunR: 0.12 }, title: { en: "Editorial Intelligence", zh: "编辑型智能内容" }, intro: { en: "The essays and newsletter behind Immersation, across health, AI and wealth.", zh: "智枢阁的文章与信札，覆盖健康、AI 与财富。" }, actions: [{ label: { en: "Articles", zh: "文章" }, href: "/articles" }, { label: { en: "Newsletter", zh: "信札" }, href: "/newsletter" }] },
  "digital-publishing": { scene: { time: 2.1, seed: 19, sunX: 0.74, sunY: 0.52, sunR: 0.16 }, dark: true, title: { en: "Digital Publishing", zh: "数字出版" }, intro: { en: "Guides, books and workbooks in preparation. Free titles open in the Reading Room.", zh: "筹备中的指南、书籍与工作手册。免费内容可在阅读室打开。" }, actions: [{ label: { en: "Open the Reading Room", zh: "进入阅读室" }, href: "/reading-room" }] },
  "ai-toolkits": { scene: { time: 2.5, seed: 77, sunX: 0.76, sunY: 0.68, sunR: 0.07 }, dark: true, art: "nodes", title: { en: "AI Toolkits", zh: "AI 工具包" }, intro: { en: "Prompts, templates and workflow plans in preparation, built to reduce repeated work.", zh: "筹备中的提示词、模板与工作流方案，用于减少重复劳动。" } },
  "audio-experiences": { scene: { time: 2.05, seed: 36, water: 1, sunX: 0.7, sunY: 0.5, sunR: 0.15 }, dark: true, art: "breath", title: { en: "Audio Experiences", zh: "音频体验" }, intro: { en: "Ideas for walking, resting and focused listening.", zh: "适合散步、休息与专注聆听的内容。" }, actions: [{ label: { en: "Enter the Listening Room", zh: "进入聆听室" }, href: "/listening-room" }] },
  "wealth-frameworks": { scene: { time: 1.2, seed: 95, sunX: 0.66, sunY: 0.74, sunR: 0.08 }, art: "route", title: { en: "Wealth Frameworks", zh: "财富框架" }, intro: { en: "Decision aids for risk, allocation and time, in preparation. Education only.", zh: "筹备中的风险、配置与时间决策工具。仅供学习。" } },
  support: { scene: { time: 0.9, seed: 8, water: 1, sunX: 0.75, sunY: 0.66, sunR: 0.09 }, title: { en: "Support", zh: "支持" }, intro: { en: "Questions about an essay, your account, an order or your data all come to one address.", zh: "关于文章、账户、订单或个人数据的问题，都可发送至同一邮箱。" } },
  privacy: { scene: { time: 0.6, seed: 14, mist: 0.18, sunX: 0.8, sunY: 0.68, sunR: 0.07 }, title: { en: "Privacy Policy", zh: "隐私政策" }, intro: { en: "What this website collects, who handles it and how to have it removed.", zh: "本网站收集什么、由谁处理，以及如何删除。" } },
  terms: { scene: { time: 0.85, seed: 63, mist: 0.18, sunX: 0.8, sunY: 0.68, sunR: 0.07 }, title: { en: "Terms of Use", zh: "使用条款" }, intro: { en: "The rules for reading, buying and using what Immersation publishes.", zh: "阅读、购买与使用智枢阁内容的规则。" } },
};

export function HeroArt({ kind, dark }: { kind: "nodes" | "breath" | "route"; dark?: boolean }) {
  const line = dark ? "#E8DDCF" : "#1A2F24", warm = dark ? "#D9A07F" : "#8B5A44";
  if (kind === "breath") return (
    <svg viewBox="0 0 400 400" className="hero-art art-breath" aria-hidden="true">
      {[46, 82, 118, 154, 190].map((r, i) => <circle key={r} cx="200" cy="200" r={r} fill="none" stroke={i === 0 ? warm : line} strokeWidth={i === 0 ? 2 : 1} opacity={0.8 - i * 0.13} style={{ animationDelay: `${i * 0.28}s` }} />)}
    </svg>
  );
  if (kind === "route") return (
    <svg viewBox="0 0 400 400" className="hero-art art-route" aria-hidden="true">
      <circle cx="200" cy="200" r="172" fill="none" stroke={line} opacity=".35" />
      {Array.from({ length: 48 }, (_, i) => <line key={i} x1="200" y1="28" x2="200" y2={i % 12 ? (i % 4 ? 34 : 42) : 54} stroke={line} opacity={i % 12 ? 0.35 : 0.8} transform={`rotate(${i * 7.5} 200 200)`} />)}
      <path pathLength={1} className="art-draw" d="M52 296 C92 286 104 250 140 254 S186 226 206 196 S250 178 262 146 S316 118 346 84" fill="none" stroke={warm} strokeWidth="2.5" strokeLinecap="round" />
      {[[140, 254], [206, 196], [262, 146]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill={dark ? "#0D1813" : "#F4F1EB"} stroke={warm} strokeWidth="2" />)}
      <circle cx="346" cy="84" r="7" fill={warm} />
    </svg>
  );
  const nodes: [number, number][] = [[60, 120], [70, 250], [150, 60], [168, 190], [150, 320], [262, 116], [276, 262], [346, 190]];
  const links = [[0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [3, 6], [4, 6], [5, 7], [6, 7]];
  return (
    <svg viewBox="0 0 400 400" className="hero-art art-nodes" aria-hidden="true">
      {links.map(([a, b], i) => { const [x1, y1] = nodes[a], [x2, y2] = nodes[b]; const d = `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`; return <g key={i}><path d={d} fill="none" stroke={line} opacity=".4" /><path d={d} pathLength={1} className="art-signal" fill="none" stroke={warm} strokeWidth="2.5" strokeLinecap="round" style={{ animationDelay: `${i * 0.45}s` }} /></g>; })}
      {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 7 ? 11 : 6} fill={i === 7 ? warm : dark ? "#15251D" : "#F4F1EB"} stroke={i === 7 ? warm : line} strokeWidth="1.5" />)}
    </svg>
  );
}

export default function PageHero({ view, lang, children }: { view: View; lang: "en" | "zh"; children?: ReactNode }) {
  const hero = PAGE_HEROES[view];
  const box = useRef<HTMLElement>(null), copy = useRef<HTMLDivElement>(null), art = useRef<HTMLDivElement>(null);
  const drive = useRef<Partial<Scene>>({});
  useSectionProgress(box, () => {
    if (reducedMotion() || !box.current) return;
    const p = Math.max(0, Math.min(1, scrollY / box.current.offsetHeight));
    drive.current.climb = p * 0.8;
    if (copy.current) copy.current.style.translate = `0 ${(p * 150).toFixed(1)}px`;
    if (art.current) art.current.style.translate = `0 ${(p * 60).toFixed(1)}px`;
  });
  if (!hero) return null;
  return (
    <section ref={box} className={`page-hero ${hero.dark ? "is-dark" : ""}`} data-page-hero={view}>
      <InkLandscape key={view} scene={hero.scene} drive={drive} />
      <div className="page-hero-inner">
        <div ref={copy} className="page-hero-copy">
          {hero.parent && <p className="page-hero-parent"><a href={hero.parent.href}>{hero.parent.label[lang]}</a></p>}
          <h1>{hero.title[lang]}</h1>
          <p className="page-hero-intro">{hero.intro[lang]}</p>
          {hero.actions && <div className="ix-actions">{hero.actions.map((a, i) => <a key={a.href + i} href={a.href} className={`ix-btn ${i === 0 && view !== "pillars" ? "ix-btn-solid" : "ix-btn-line"}`}>{a.label[lang]}</a>)}</div>}
          {children}
        </div>
        {hero.art && <div ref={art} className="page-hero-art"><HeroArt kind={hero.art} dark={hero.dark} /></div>}
      </div>
      <Ridge seed={hero.scene.seed} color="#F4F1EB" trees={view !== "privacy" && view !== "terms"} className="page-hero-edge" />
    </section>
  );
}

const NEXT: Partial<Record<View, View>> = { about: "pillars", pillars: "pillar-mindfulness", "pillar-mindfulness": "pillar-ai", "pillar-ai": "pillar-wealth", "pillar-wealth": "articles", articles: "newsletter", newsletter: "articles", "editorial-intelligence": "articles", "digital-publishing": "ai-toolkits", "ai-toolkits": "wealth-frameworks", "wealth-frameworks": "audio-experiences", "audio-experiences": "digital-publishing" };

/** The way out of a page: hills at different distances slide past each other behind the next title. */
export function NextPage({ view, lang }: { view: View; lang: "en" | "zh" }) {
  const next = NEXT[view], hero = next && PAGE_HEROES[next];
  if (!next || !hero) return null;
  const s = hero.scene.seed;
  return (
    <a href={VIEW_PATHS[next]} className="next-page">
      <i className="next-sun" data-drift="0.22" />
      <span className="next-hill is-far" data-drift="0.13"><Ridge seed={s + 3} color="#B7B9A8" trees={false} /></span>
      <span className="next-hill is-mid" data-drift="0.04"><Ridge seed={s + 11} color="#7F9080" /></span>
      <span className="next-hill is-near" data-drift="-0.07"><Ridge seed={s + 21} color="#3C5446" /></span>
      <span className="next-copy"><small>{lang === "en" ? "Next" : "下一页"}</small><strong>{hero.title[lang]}</strong></span>
    </a>
  );
}
export const hasNextPage = (view: View, slug: string | null) => !!NEXT[view] && !(view === "articles" && slug);
