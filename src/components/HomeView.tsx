import { type CSSProperties, FormEvent, useMemo, useRef, useState } from "react";
import InkLandscape, { Scene, reducedMotion } from "./fx/InkLandscape";
import Ridge from "./fx/Ridge";
import PillarMark, { type PillarId } from "./fx/PillarMark";
import { useSectionProgress } from "./fx/useScrollFX";
import { track } from "../lib/track";

type Lang = "en" | "zh";
const t = (lang: Lang, en: string, zh: string) => (lang === "en" ? en : zh);
const clamp = (n: number) => Math.max(0, Math.min(1, n));

export const PILLARS: { id: PillarId; href: string; name: { en: string; zh: string }; title: { en: string; zh: string }; text: { en: string; zh: string } }[] = [
  { id: "body", href: "/pillars/mindfulness-health-longevity", name: { en: "Body", zh: "身体" }, title: { en: "Mindfulness Health & Longevity", zh: "正念健康与长寿" }, text: { en: "Sleep, recovery, stress and attention. Everything else you plan runs on these.", zh: "睡眠、恢复、压力与专注。你计划的一切，都以此为基础运行。" } },
  { id: "tool", href: "/pillars/ai-automation", name: { en: "Tool", zh: "工具" }, title: { en: "AI Automation", zh: "AI 自动化" }, text: { en: "Workflows and prompts that take repeated work off your hands, and stay simple enough to trust.", zh: "替你承担重复工作的流程与提示词，并且简单到值得信任。" } },
  { id: "capital", href: "/pillars/wealth-cognition", name: { en: "Capital", zh: "资本" }, title: { en: "Wealth Cognition", zh: "财富认知" }, text: { en: "How to think about risk, value and time over decades. Education, not investment advice.", zh: "如何以数十年的尺度思考风险、价值与时间。仅供学习，不构成投资建议。" } },
];

export function essayDate(article: any, lang: Lang) {
  const stamp = Date.parse(article?.date?.en || "") || Date.parse(article?.created_at || "");
  if (!Number.isFinite(stamp) || !stamp) return "";
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "zh-CN", { day: "numeric", month: "long", year: "numeric" }).format(stamp);
}

export function Cover({ article, lang, seed }: { article: any; lang: Lang; seed: number }) {
  // Judged against the current picture: essays arrive after the first draw.
  const [broken, setBroken] = useState<string>(), failed = !article.cover || broken === article.cover;
  if (failed) return <span className={`essay-cover is-drawn sky-${seed % 4}`} style={{ "--sun-x": `${14 + (seed * 37) % 66}%`, "--sun-y": `${14 + (seed * 23) % 34}%` } as CSSProperties} aria-hidden="true"><i /><Ridge seed={seed} color="var(--far, #7F8F80)" trees={false} /><Ridge seed={seed + 9} color="var(--close, #1A2F24)" /></span>;
  return <span className="essay-cover"><img src={article.cover} alt={article.coverAlt?.[lang] || ""} loading="lazy" decoding="async" onError={() => setBroken(article.cover)} /></span>;
}

const narrow = () => typeof innerWidth !== "undefined" && innerWidth < 640;

function Hero({ lang }: { lang: Lang }) {
  const scene = useMemo<Scene>(() => narrow() || innerWidth < 1000 ? { time: 0.05, seed: 3, sunX: 0.88, sunY: 0.75, sunR: 0.15, free: true } : { time: 0.05, seed: 3, sunX: 0.7, sunY: 0.6, sunR: 0.15 }, []);
  const drive = useRef<Partial<Scene>>({});
  const box = useRef<HTMLElement>(null), copy = useRef<HTMLDivElement>(null), near = useRef<HTMLDivElement>(null), mid = useRef<HTMLDivElement>(null);
  useSectionProgress(box, p => {
    if (reducedMotion()) return;
    Object.assign(drive.current, { climb: p, time: p * 0.7, sunY: scene.sunY! + p * 0.1 });
    if (copy.current) copy.current.style.translate = `0 ${(p * 34).toFixed(2)}vh`;
    if (mid.current) mid.current.style.translate = `0 ${(-p * 52).toFixed(2)}vh`;
    if (near.current) near.current.style.translate = `0 ${(-p * 90).toFixed(2)}vh`;
  });
  return (
    <section ref={box} className="home-hero" id="hero">
      <div className="home-hero-stage">
        <InkLandscape scene={scene} drive={drive} />
        <div ref={copy} className="home-hero-copy">
          <h1>{lang === "en" ? <>Build Your Personal <em>Intelligence</em> System.</> : <>构建你的<em>个人智能</em>系统</>}</h1>
          <p>{t(lang, "Essays for people who have to look after their own body, tools and capital. Start with one question that matters to you this week.", "写给需要自己照看身体、工具与资本的人。从本周对你最重要的一个问题开始。")}</p>
          <div className="ix-actions">
            <a className="ix-btn ix-btn-solid" href="/articles" onClick={() => track("cta_click", { item: "read_essays", source: "home_hero" })}>{t(lang, "Read the essays", "阅读文章")}</a>
            <a className="ix-btn ix-btn-line" href="/pillars/mindfulness-health-longevity" onClick={() => track("cta_click", { item: "explore_body", source: "home_hero" })}>{t(lang, "Explore Body", "探索身体支柱")}</a>
          </div>
        </div>
        <div ref={mid} className="home-ridge home-ridge-mid"><Ridge seed={71} color="#2B4537" /></div>
        <div ref={near} className="home-ridge home-ridge-near"><Ridge seed={29} color="#1A2F24" /><b /></div>
      </div>
    </section>
  );
}

function Statement({ lang }: { lang: Lang }) {
  const box = useRef<HTMLElement>(null);
  const words = lang === "en" ? "Not more information. A better system.".split(" ") : ["不是", "更多", "信息，", "而是", "更好的", "系统。"];
  useSectionProgress(box, p => box.current?.querySelectorAll<HTMLElement>("[data-word]").forEach((el, i, all) => {
    el.style.setProperty("--on", reducedMotion() ? "1" : clamp(p * 1.35 * all.length - i).toFixed(3));
  }));
  return (
    <section ref={box} className="home-statement" id="brand-essence">
      <div className="home-statement-stage">
        <h2>{words.map((w, i) => <span key={w + i} data-word>{w}{lang === "en" ? " " : ""}</span>)}</h2>
        <p>{t(lang, "Most advice arrives in pieces: a sleep tip, a new app, a market opinion. Immersation puts the pieces in one order, so a decision about one part of your life makes the others easier.", "多数建议都是碎片：一条睡眠技巧、一个新应用、一种市场观点。智枢阁把它们排成一个顺序，让你在某一处的决定，使其他部分更轻松。")}</p>
      </div>
    </section>
  );
}

function Pillars({ lang, articles }: { lang: Lang; articles: any[] }) {
  const box = useRef<HTMLElement>(null), rail = useRef<HTMLDivElement>(null), ink = useRef<SVGPathElement>(null);
  useSectionProgress(box, p => {
    if (!rail.current) return;
    const flat = reducedMotion() || innerWidth < 1024;
    rail.current.style.transform = flat ? "" : `translate3d(${(-p * (rail.current.scrollWidth - innerWidth)).toFixed(1)}px,0,0)`;
    if (ink.current) ink.current.style.strokeDashoffset = flat ? "0" : String(1 - clamp(0.2 + p * 0.85));
  });
  return (
    <section ref={box} className="home-pillars" id="pillars">
      <div className="home-pillars-stage">
        <div ref={rail} className="home-pillars-rail">
          <svg className="home-ink-line" viewBox="0 0 3000 600" preserveAspectRatio="none" aria-hidden="true"><path ref={ink} pathLength={1} d="M0 560 C260 560 330 300 620 300 S900 520 1180 470 S1500 130 1760 240 S2060 520 2320 420 S2700 150 3000 90" /></svg>
          <header className="home-pillars-head"><h2>{t(lang, "Three pillars, joined.", "三大支柱，彼此相连。")}</h2><p>{t(lang, "Start with the one that is failing you now.", "从此刻最让你吃力的那一处开始。")}</p></header>
          {PILLARS.map(p => {
            const essay = articles.find(a => a.pillar === p.id);
            return (
              <article key={p.id} className={`home-pillar is-${p.id}`}>
                <div className="home-pillar-art"><PillarMark id={p.id} tone={p.id === "tool" ? "light" : "ink"} echo /></div>
                <div className="home-pillar-copy">
                  <h3>{p.name[lang]}</h3>
                  <strong>{p.title[lang]}</strong>
                  <p>{p.text[lang]}</p>
                  <a className="ix-link" href={p.href} onClick={() => track("cta_click", { item: `pillar_${p.id}`, source: "home_pillars" })}>{t(lang, `Explore ${p.name.en}`, `探索${p.name.zh}`)}</a>
                  {essay && <a className="home-pillar-essay" href={`/articles/${essay.slug || essay.id}`}><small>{t(lang, "Latest essay", "最新文章")}</small>{essay.title[lang]}</a>}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Your covers as one filmstrip. The panel you point at, focus or tap opens; the rest wait as slices. */
function Essays({ lang, articles }: { lang: Lang; articles: any[] }) {
  const list = articles.slice(0, 5);
  const [open, setOpen] = useState(0);
  if (!list.length) return null;
  const lit = list[Math.min(open, list.length - 1)];
  return (
    <section className="reels" id="editorial">
      <Ridge seed={66} color="#F4F1EB" trees={false} className="reels-top" />
      <div className="reels-glow" aria-hidden="true">{lit.cover && <img key={lit.cover} src={lit.cover} alt="" />}</div>
      <header className="ix-wrap"><h2>{t(lang, "Read something useful", "读一篇有用的文章")}</h2><a className="ix-link" href="/articles">{t(lang, "View all essays", "查看全部文章")}</a></header>
      <div className="reels-strip">
        {list.map((a, i) => {
          const pillar = PILLARS.find(p => p.id === a.pillar);
          return (
            <a key={a.slug || a.id} href={`/articles/${a.slug || a.id}`} className={`reel ${i === open ? "is-open" : ""}`}
              onPointerEnter={e => { if (e.pointerType === "mouse") setOpen(i); }} onFocus={() => setOpen(i)}
              onClick={e => { if (i !== open && innerWidth >= 720 && matchMedia("(hover: none)").matches) { e.preventDefault(); setOpen(i); } }}>
              <Cover article={a} lang={lang} seed={i * 13 + 4} />
              <span className="reel-shade" />
              {pillar && <PillarMark id={pillar.id} size={44} tone="light" className="reel-mark" />}
              <span className="reel-spine" aria-hidden="true">{a.title[lang]}</span>
              <span className="reel-copy">
                <span className="reel-meta">{[a.category?.[lang], essayDate(a, lang)].filter(Boolean).join(" · ")}</span>
                <span className="reel-title" role="heading" aria-level={3}>{a.title[lang]}</span>
                <span className="reel-excerpt">{a.excerpt?.[lang] || a.description?.[lang]}</span>
                <span className="reel-go" aria-hidden="true">{t(lang, "Read essay", "阅读文章")}</span>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

const PLEDGES = {
  en: [
    ["show you what is proven, and what is only our view.", "dress up an opinion as a fact."],
    ["help you think clearly about your health and money.", "tell you what to take, buy or sell."],
    ["use AI to save effort, and leave the final judgment to people.", "ask you to trust a machine blindly."],
    ["finish a product before we open it for sale.", "rush you with countdowns or false scarcity."],
    ["send only the emails you asked for.", "sell your address or follow you around the web."],
  ],
  zh: [
    ["告诉你哪些已被证实，哪些只是我们的看法。", "把观点包装成事实。"],
    ["帮助你更清醒地思考健康与金钱。", "告诉你该吃什么药、买卖什么资产。"],
    ["用 AI 节省精力，把最终判断留给人。", "要求你盲目相信机器。"],
    ["在产品完成之后，才开放销售。", "用倒计时或虚假稀缺催促你。"],
    ["只发送你主动订阅的邮件。", "出售你的邮箱，或在网上追踪你。"],
  ],
};
/** The edge where day meets night: torn, not ruled. */
const DUSK_EDGE = (() => { let s = 7; const r = () => { const x = Math.sin(s++ * 91.7) * 43758.5; return x - Math.floor(x); }; return Array.from({ length: 61 }, (_, i) => `calc(var(--split) + ${(Math.sin(i * 0.42) * 13 + Math.sin(i * 1.3) * 5 + (r() - 0.5) * 9).toFixed(1)}px) ${(i / 0.6).toFixed(2)}%`).join(","); })();

/** One valley, two hours. The promises stand in daylight, the refusals at night. */
function Pledge({ lang }: { lang: Lang }) {
  const box = useRef<HTMLElement>(null), lean = useRef(0);
  const place = () => {
    const el = box.current; if (!el) return;
    const b = el.getBoundingClientRect(), fall = reducedMotion() ? 1 : clamp((innerHeight * 0.95 - b.top) / (innerHeight * 0.6));
    el.style.setProperty("--split", `${(50 + (1 - fall) * (1 - fall) * 52 + lean.current * 4 * fall).toFixed(2)}%`);
    el.style.setProperty("--rise", String(reducedMotion() ? 0.5 : clamp((innerHeight - b.top) / (b.height + innerHeight * 0.4))));
  };
  useSectionProgress(box, place);
  const rows = PLEDGES[lang], heads = [t(lang, "We promise to", "我们承诺"), t(lang, "We refuse to", "我们拒绝")];
  const layer = (side: 0 | 1) => (
    <div className={`pledge-layer ${side ? "is-night" : "is-day"}`} style={side ? { "--edge": `polygon(${DUSK_EDGE}, 101% 100%, 101% 0%)` } as CSSProperties : undefined}>
      <i className="pledge-disc" />
      <Ridge seed={14} color={side ? "#2B4537" : "#CDBFA9"} trees={false} className="pledge-hill is-1" />
      <Ridge seed={39} color={side ? "#1B3026" : "#93A08F"} className="pledge-hill is-2" />
      <Ridge seed={52} color={side ? "#0C1611" : "#4B6354"} className="pledge-hill is-3" />
      <div className="ix-wrap pledge-grid">
        {/* Each layer holds both columns so the rows line up; the other half is invisible and unread. */}
        <h2>{heads.map((h, i) => <span key={h} data-mute={i !== side || undefined} aria-hidden={i !== side || undefined}>{h}</span>)}</h2>
        <ul>{rows.map(row => <li key={row[0]}>{row.map((x, i) => <span key={x} data-mute={i !== side || undefined} aria-hidden={i !== side || undefined}>{x}</span>)}</li>)}</ul>
      </div>
    </div>
  );
  return (
    <section ref={box} className="pledge" id="promise" onPointerMove={e => { if (e.pointerType === "mouse" && !reducedMotion()) { lean.current = e.clientX / innerWidth - 0.5; place(); } }}>
      {layer(0)}{layer(1)}
      <p className="pledge-foot"><a href="/support">{t(lang, "Caught us breaking one? Tell us and we’ll put it right.", "发现我们违背了承诺？请告诉我们，我们会改正。")}</a></p>
    </section>
  );
}

function Signup({ lang, onSubscribe }: { lang: Lang; onSubscribe: (email: string, tags: string[]) => Promise<boolean> }) {
  const box = useRef<HTMLElement>(null), drive = useRef<Partial<Scene>>({});
  const scene = useMemo<Scene>(() => narrow() || innerWidth < 1000 ? { time: 2.8, seed: 47, meteors: 1, sunX: 0.8, sunY: 0.84, sunR: 0.09, free: true } : { time: 2.8, seed: 47, meteors: 1, sunX: 0.24, sunY: 0.66, sunR: 0.1 }, []);
  const [email, setEmail] = useState(""), [tags, setTags] = useState<string[]>([]), [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle"), [problem, setProblem] = useState("");
  useSectionProgress(box, () => {
    if (reducedMotion()) return;
    const b = box.current!.getBoundingClientRect(), p = clamp((innerHeight - b.top) / (b.height + innerHeight * 0.2));
    Object.assign(drive.current, { time: 2.35 + p * 0.65, climb: 0.35 - p * 0.35, sunY: scene.sunY! - 0.16 + p * 0.22 });
  });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) { setState("error"); setProblem(t(lang, "Enter an email address like name@example.com.", "请输入类似 name@example.com 的邮箱地址。")); return; }
    setState("busy"); setProblem("");
    const ok = await onSubscribe(value, tags).catch(() => false);
    if (ok) { setState("done"); track("newsletter_signup", { source: "home" }); }
    else { setState("error"); setProblem(t(lang, "We couldn’t add you just now. Your address was not lost: try again in a minute.", "暂时无法完成订阅。你输入的地址仍保留，请稍后再试。")); }
  };
  return (
    <section ref={box} className="home-signup" id="newsletter">
      <div className="home-night"><div><InkLandscape scene={scene} drive={drive} /></div></div>
            <div className="ix-wrap">
        <div className="home-signup-panel">
          <h2>{t(lang, "Receive Clearer Signals.", "收纳清澈信号")}</h2>
          {state === "done" ? <p className="home-signup-done" role="status">{t(lang, "You’re on the list. The next essay will come to your inbox.", "订阅成功。下一篇文章将发送到你的邮箱。")}</p> : (
            <form onSubmit={submit} noValidate>
              <p>{t(lang, "New essays by email. Unsubscribe from any message.", "新文章通过邮件送达，每封邮件均可退订。")}</p>
              <label htmlFor="home-email">{t(lang, "Email address", "邮箱地址")}</label>
              <div className="home-signup-row">
                <input id="home-email" type="email" autoComplete="email" value={email} onChange={e => { setEmail(e.target.value); if (state === "error") setState("idle"); }} aria-invalid={state === "error"} aria-describedby={problem ? "home-email-problem" : undefined} />
                <button className="ix-btn ix-btn-light" disabled={state === "busy"}>{state === "busy" ? t(lang, "Adding you…", "正在提交…") : t(lang, "Subscribe", "订阅")}</button>
              </div>
              {state === "error" && <p id="home-email-problem" className="home-signup-error" role="alert">{problem}</p>}
              <fieldset><legend>{t(lang, "Tell us what you want to read (optional)", "想读哪些主题（可选）")}</legend>
                {PILLARS.map(p => <label key={p.id}><input type="checkbox" checked={tags.includes(p.id)} onChange={() => setTags(v => v.includes(p.id) ? v.filter(x => x !== p.id) : [...v, p.id])} />{p.name[lang]}</label>)}
              </fieldset>
              <small>{t(lang, "We use your address only to send this newsletter.", "你的地址仅用于发送本刊。")} <a href="/privacy-policy">{t(lang, "Privacy Policy", "隐私政策")}</a></small>
            </form>
          )}
        </div>
        <p className="home-family">{t(lang, "Healthy Recipe Labs is our food and kitchen brand, part of the Body pillar.", "Healthy Recipe Labs 是我们旗下的饮食与厨房品牌，隶属“身体”支柱。")} <a href="https://healthyrecipelabs.com/">{t(lang, "Visit its site", "访问其网站（英文）")}</a></p>
      </div>
    </section>
  );
}

export default function HomeView({ lang, articles, onSubscribe }: { lang: Lang; articles: any[]; onSubscribe: (email: string, tags: string[]) => Promise<boolean> }) {
  return (
    <main className="home">
      <Hero lang={lang} />
      <Statement lang={lang} />
      <Pillars lang={lang} articles={articles} />
      <Essays lang={lang} articles={articles} />
      <Pledge lang={lang} />
      <Signup lang={lang} onSubscribe={onSubscribe} />
    </main>
  );
}
