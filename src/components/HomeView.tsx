import { FormEvent, useMemo, useRef, useState } from "react";
import InkLandscape, { Scene, reducedMotion } from "./fx/InkLandscape";
import Ridge from "./fx/Ridge";
import { HeroArt } from "./fx/PageHero";
import { useSectionProgress } from "./fx/useScrollFX";
import { track } from "../lib/track";

type Lang = "en" | "zh";
const t = (lang: Lang, en: string, zh: string) => (lang === "en" ? en : zh);
const clamp = (n: number) => Math.max(0, Math.min(1, n));

const PILLARS = [
  { id: "body", art: "breath" as const, href: "/pillars/mindfulness-health-longevity", name: { en: "Body", zh: "身体" }, title: { en: "Mindfulness Health & Longevity", zh: "正念健康与长寿" }, text: { en: "Sleep, recovery, stress and attention. Everything else you plan runs on these.", zh: "睡眠、恢复、压力与专注。你计划的一切，都以此为基础运行。" } },
  { id: "tool", art: "nodes" as const, href: "/pillars/ai-automation", name: { en: "Tool", zh: "工具" }, title: { en: "AI Automation", zh: "AI 自动化" }, text: { en: "Workflows and prompts that take repeated work off your hands, and stay simple enough to trust.", zh: "替你承担重复工作的流程与提示词，并且简单到值得信任。" } },
  { id: "capital", art: "route" as const, href: "/pillars/wealth-cognition", name: { en: "Capital", zh: "资本" }, title: { en: "Wealth Cognition", zh: "财富认知" }, text: { en: "How to think about risk, value and time over decades. Education, not investment advice.", zh: "如何以数十年的尺度思考风险、价值与时间。仅供学习，不构成投资建议。" } },
];

export function essayDate(article: any, lang: Lang) {
  const stamp = Date.parse(article?.date?.en || "") || Date.parse(article?.created_at || "");
  if (!Number.isFinite(stamp) || !stamp) return "";
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "zh-CN", { day: "numeric", month: "long", year: "numeric" }).format(stamp);
}

function Cover({ article, lang, seed }: { article: any; lang: Lang; seed: number }) {
  const [failed, setFailed] = useState(!article.cover);
  if (failed) return <span className="essay-cover is-drawn" aria-hidden="true"><i /><Ridge seed={seed} color="#7F8F80" trees={false} /><Ridge seed={seed + 9} color="#1A2F24" /></span>;
  return <span className="essay-cover"><img src={article.cover} alt={article.coverAlt?.[lang] || ""} loading="lazy" decoding="async" onError={() => setFailed(true)} /></span>;
}

const narrow = () => typeof innerWidth !== "undefined" && innerWidth < 640;

function Hero({ lang }: { lang: Lang }) {
  const scene = useMemo<Scene>(() => narrow() ? { time: 0.05, seed: 3, sunX: 0.88, sunY: 0.75, sunR: 0.15, free: true } : { time: 0.05, seed: 3, sunX: 0.7, sunY: 0.6, sunR: 0.15 }, []);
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
                <div className="home-pillar-art"><HeroArt kind={p.art} dark={p.id === "tool"} /></div>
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

function Essays({ lang, articles }: { lang: Lang; articles: any[] }) {
  const box = useRef<HTMLElement>(null), grid = useRef<HTMLDivElement>(null);
  const list = articles.slice(0, 5);
  useSectionProgress(box, () => {
    if (!grid.current || reducedMotion()) return;
    const p = clamp((innerHeight - grid.current.getBoundingClientRect().top) / (innerHeight * 0.85));
    const wide = innerWidth >= 900 ? 1 : 0.25;
    Array.from(grid.current.children).forEach((el, i) => {
      const k = (1 - p) * wide, side = i % 2 ? 1 : -1;
      (el as HTMLElement).style.setProperty("--settle", `translate(${(side * k * (26 + i * 9)).toFixed(1)}px, ${(k * (70 + i * 34)).toFixed(1)}px) rotate(${(side * k * (2.5 + i)).toFixed(2)}deg)`);
    });
  });
  if (!list.length) return null;
  return (
    <section ref={box} className="home-essays" id="editorial">
      <div className="ix-wrap">
        <header><h2>{t(lang, "Read something useful", "读一篇有用的文章")}</h2><a className="ix-link" href="/articles">{t(lang, "View all essays", "查看全部文章")}</a></header>
        <div ref={grid} className="home-essays-grid" data-count={list.length}>
          {list.map((a, i) => (
            <div className="essay-slot" key={a.slug || a.id}>
              <a className="essay-card" data-tilt href={`/articles/${a.slug || a.id}`}>
                <Cover article={a} lang={lang} seed={i * 13 + 4} />
                <span className="essay-body">
                  <span className="essay-meta">{[a.category?.[lang], essayDate(a, lang)].filter(Boolean).join(" · ")}</span>
                  <span className="essay-title" role="heading" aria-level={3}>{a.title[lang]}</span>
                  {i === 0 && <span className="essay-excerpt">{a.excerpt?.[lang] || a.description?.[lang]}</span>}
                </span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Promise_({ lang }: { lang: Lang }) {
  const doing = lang === "en" ? ["Say what is known and what is our opinion.", "Correct an essay when a reader shows us a mistake.", "Keep a product closed until it is finished."] : ["区分已知事实与我们的观点。", "读者指出错误时，更正文章。", "产品完成之前，不开放销售。"];
  const never = lang === "en" ? ["Give medical, legal or investment advice.", "Follow you around other websites.", "Sell your email address."] : ["提供医疗、法律或投资建议。", "在其他网站上追踪你。", "出售你的邮箱地址。"];
  return (
    <section className="home-promise" id="promise">
      <div className="ix-wrap">
        <h2>{t(lang, "What we promise, and what we don’t do", "我们承诺什么，不做什么")}</h2>
        <div className="home-promise-cols">
          <div><h3>{t(lang, "We will", "我们会")}</h3><ul>{doing.map(x => <li key={x}>{x}</li>)}</ul></div>
          <div className="is-not"><h3>{t(lang, "We won’t", "我们不会")}</h3><ul>{never.map(x => <li key={x}>{x}</li>)}</ul></div>
        </div>
      </div>
    </section>
  );
}

function Signup({ lang, onSubscribe }: { lang: Lang; onSubscribe: (email: string, tags: string[]) => Promise<boolean> }) {
  const box = useRef<HTMLElement>(null), drive = useRef<Partial<Scene>>({});
  const scene = useMemo<Scene>(() => narrow() ? { time: 2.8, seed: 47, sunX: 0.8, sunY: 0.84, sunR: 0.09, free: true } : { time: 2.8, seed: 47, sunX: 0.24, sunY: 0.66, sunR: 0.1 }, []);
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
      <Ridge seed={57} color="#E8DDCF" trees={false} className="home-signup-top" />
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
        <p className="home-family">{t(lang, "Immersation is published by Malttrix｜梦萃, which also runs Healthy Recipe Labs.", "Immersation｜智枢阁 由 Malttrix｜梦萃 出版，旗下另有 Healthy Recipe Labs。")}</p>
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
      <Promise_ lang={lang} />
      <Signup lang={lang} onSubscribe={onSubscribe} />
    </main>
  );
}
