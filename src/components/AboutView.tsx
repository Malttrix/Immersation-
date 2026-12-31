import { useRef, type CSSProperties } from "react";
import PillarMark, { MARKS, type PillarId } from "./fx/PillarMark";
import Ridge from "./fx/Ridge";
import { reducedMotion } from "./fx/InkLandscape";
import { useSectionProgress } from "./fx/useScrollFX";

type Lang = "en" | "zh";
const t = (lang: Lang, en: string, zh: string) => (lang === "en" ? en : zh);
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const IDS: PillarId[] = ["body", "tool", "capital"];

const STEPS = {
  en: [
    ["Mindfulness Health & Longevity", "Sleep, recovery, focus and a settled nervous system. A stable body allows clear thinking."],
    ["AI Automation", "Workflows, prompts and tools that take repeated work away. Intelligent leverage allows better work."],
    ["Wealth Cognition", "Judgment about money, risk, value and time. Long-term capital thinking allows value to compound."],
  ],
  zh: [
    ["正念健康与长寿管理", "睡眠、恢复、专注与平稳的神经系统。稳定的身体，让思考清晰。"],
    ["AI 自动化", "以工作流、提示词与工具承担重复劳动。智能杠杆，让工作更好。"],
    ["财富认知", "关于金钱、风险、价值与时间的判断。长期资本思维，让价值累积。"],
  ],
};

/** The three marks are drawn by one line, then slide together into a single system. */
function System({ lang }: { lang: Lang }) {
  const box = useRef<HTMLElement>(null);
  useSectionProgress(box, raw => {
    const el = box.current!, still = reducedMotion() || innerWidth < 640, p = still ? 0 : raw;
    const join = clamp((p - 0.72) / 0.16), e = join * join * (3 - 2 * join);
    el.dataset.step = still ? "all" : p < 0.24 ? "0" : p < 0.48 ? "1" : p < 0.72 ? "2" : "3";
    IDS.forEach((id, i) => {
      const g = el.querySelector<SVGGElement>(`[data-mark="${id}"]`)!, drawn = still ? 1 : clamp((p - i * 0.24 + 0.04) / 0.2);
      // Triangle inside circle inside square, around one point.
      const size = 1 + ([1.02, 1.42, 0.68][i] - 1) * e, cx = i * 120 + 60 + (1 - i) * 120 * e, cy = 60 - (id === "capital" ? 4 * e : 0);
      g.setAttribute("transform", `translate(${cx.toFixed(2)} ${cy.toFixed(2)}) scale(${size.toFixed(4)}) translate(-60 -60)`);
      g.style.setProperty("--drawn", drawn.toFixed(3)); g.style.setProperty("--thread", (1 - e).toFixed(3));
      g.style.setProperty("--ink", (still ? 1 : 0.22 + 0.78 * clamp(drawn * 2.4)).toFixed(3));
    });
    el.style.setProperty("--join", e.toFixed(3)); el.style.setProperty("--thread", (1 - e).toFixed(3));
  });
  return (
    <section ref={box} className="system" data-step="0">
      <div className="system-stage">
        <h2>{t(lang, "The brand is built on three core pillars: Mindfulness Health & Longevity, AI Automation, and Wealth Cognition.", "品牌建立在三大核心支柱之上：正念健康与长寿管理、AI 自动化与财富认知。")}</h2>
        <svg className="system-art" viewBox="-16 -26 392 172" aria-hidden="true">
          <circle className="system-sun" cx="180" cy="64" r="9" />
          <defs>{IDS.map(id => <g key={id}>
            <clipPath id={`sy-${id}-l`}><rect x="-20" y="-20" width="80" height="160" /></clipPath><clipPath id={`sy-${id}-r`}><rect x="60" y="-20" width="80" height="160" /></clipPath>
            <mask id={`sy-${id}-s`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><rect x="-20" y="-20" width="160" height="160" fill="#fff" /><path d={MARKS[id].line} className="system-cut" clipPath={`url(#sy-${id}-l)`} /></mask>
            <mask id={`sy-${id}-n`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><rect x="-20" y="-20" width="160" height="160" fill="#fff" /><path d={MARKS[id].shape} fill="none" stroke="#000" strokeWidth="15" clipPath={`url(#sy-${id}-r)`} /></mask>
          </g>)}</defs>
          {IDS.map((id, i) => (
            <g key={id} data-mark={id} transform={`translate(${i * 120} 0)`}>
              <g mask={`url(#sy-${id}-s)`}><path d={MARKS[id].shape} className="system-shape" /></g>
              <g mask={`url(#sy-${id}-n)`}><path d={MARKS[id].line.replace("M0 ", "M-0.6 ")} pathLength={1} className="system-line" /></g>
              <circle cx={MARKS[id].dot[0]} cy={MARKS[id].dot[1]} r="6" className="system-dot" />
            </g>
          ))}
        </svg>
        <div className="system-words">
          {STEPS[lang].map(([title, text], i) => <div key={title} data-at={i}><h3>{title}</h3><p>{text}</p></div>)}
          <p data-at="3" className="system-whole">{t(lang, "Together, these pillars form a complete personal intelligence system for the modern individual: a system for the body, the tools, and capital thinking.", "三大支柱共同构成现代个体完整的个人智能系统：一套关于身体、工具与资本思维的系统。")}</p>
        </div>
      </div>
    </section>
  );
}

const DOORS: { id: PillarId; href: string; en: [string, string]; zh: [string, string] }[] = [
  { id: "tool", href: "/pillars/ai-automation", en: ["I have too much to do", "Reclaim time. Hand repeated work to workflows you understand."], zh: ["我事情太多", "收回时间：把重复工作交给你看得懂的流程。"] },
  { id: "body", href: "/pillars/mindfulness-health-longevity", en: ["I’m running on empty", "Restore energy. Start with sleep, recovery and attention."], zh: ["我精力透支", "恢复能量：从睡眠、恢复与专注开始。"] },
  { id: "capital", href: "/pillars/wealth-cognition", en: ["I’m unsure about money", "Build long-term value. Learn to weigh risk, value and time."], zh: ["我对金钱没有把握", "建立长期价值：学会权衡风险、价值与时间。"] },
];

function Doors({ lang }: { lang: Lang }) {
  return (
    <section className="doors">
      <h2 className="ix-wrap">{t(lang, "Where are you today?", "此刻的你，处在哪里？")}</h2>
      {DOORS.map(d => (
        <a key={d.id} href={d.href} className={`door is-${d.id}`}>
          <span className="ix-wrap"><PillarMark id={d.id} className="door-mark" /><strong>{d[lang][0]}</strong><span>{d[lang][1]}</span></span>
        </a>
      ))}
    </section>
  );
}

function Name({ lang }: { lang: Lang }) {
  const box = useRef<HTMLElement>(null);
  useSectionProgress(box, p => {
    const el = box.current!, wide = innerWidth >= 640, v = reducedMotion() ? 1 : clamp((p - 0.08) / 0.5);
    const e = v * v * (3 - 2 * v), [a, b] = ["sion", "sen"].map(k => el.querySelector<HTMLElement>(`[data-part=${k}]`)!.scrollWidth);
    el.style.setProperty("--fade", (1 - clamp((e - 0.55) / 0.45)).toFixed(3));
    el.style.setProperty("--sion", `${(a * (1 - e)).toFixed(1)}px`); el.style.setProperty("--sen", `${(b * (1 - e)).toFixed(1)}px`);
    el.style.setProperty("--gap", `${((1 - e) * (wide ? 0.22 : 0.08)).toFixed(3)}em`);
  });
  const glyphs = lang === "en"
    ? [["智", "Intelligence", "Cognition, insight and judgment."], ["枢", "Hub", "The axis that connects body, tool and capital."], ["阁", "Chamber", "A place where knowledge is kept and refined."]]
    : [["智", "智能", "认知、洞察与判断。"], ["枢", "中枢", "连接身体、工具与资本的核心。"], ["阁", "藏阁", "知识沉淀与精炼之所。"]];
  return (
    <section ref={box} className="name">
      <Ridge seed={24} color="#1A2F24" className="name-top" />
      <div className="name-stage">
        <h2 className="sr-only">{t(lang, "What the name means", "名称的含义")}</h2>
        <p className="name-word" aria-label="Immersion and Sensation make Immersation"><span aria-hidden="true">Immer<i data-part="sion">sion</i></span><span aria-hidden="true"><i data-part="sen">Sen</i>sation</span></p>
        <p className="name-line">{t(lang, "Immersion is deep focus. Sensation is awareness of what you feel. Together: immersive awareness for personal evolution.", "Immersion 是深度专注，Sensation 是对感受的觉察。合而为一：为个人进化而生的沉浸式觉知。")}</p>
        <ul>{glyphs.map(([g, name, text]) => <li key={g}><b lang="zh-Hans">{g}</b><strong>{name}</strong><span>{text}</span></li>)}</ul>
      </div>
      <Ridge seed={71} color="#F4F1EB" trees={false} className="name-end" />
    </section>
  );
}

const VALUES = {
  en: [["Depth over noise", "Structure and long-term use come before trends."], ["Calm intelligence", "We write to help you think, never to alarm you."], ["System thinking", "Health, AI and wealth affect each other, so we treat them together."], ["Human-centered AI", "AI should cut repeated work and give your attention back."], ["Long-term assets", "Each essay or guide should still be useful when you return to it."], ["Editorial integrity", "Researched, structured and corrected when we’re wrong."]],
  zh: [["深度高于噪音", "结构与长期价值，先于一时热点。"], ["冷静的智慧", "写作是为了帮助思考，而不是制造焦虑。"], ["系统化思维", "健康、AI 与财富彼此影响，因此放在一起看待。"], ["以人为本的 AI", "AI 应减少重复劳动，把注意力还给你。"], ["长期资产思维", "每篇文章与指南，再次翻开时仍应有用。"], ["编辑型信任", "经过研究、结构清晰，有错必改。"]],
};

export default function AboutView({ lang }: { lang: Lang; [key: string]: unknown }) {
  return (
    <main className="about">
      <System lang={lang} />
      <Doors lang={lang} />
      <Name lang={lang} />
      <section className="values ix-wrap">
        <h2>{t(lang, "What guides every page", "每一页背后的准则")}</h2>
        <dl>{VALUES[lang].map(([name, text], i) => <div key={name} style={{ "--i": i } as CSSProperties}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
      </section>
      <section className="mission">
        <Ridge seed={91} color="#1A2F24" className="name-top" />
        <i className="mission-sun" data-drift="0.12" />
        <div className="ix-wrap">
          <h2>{t(lang, "Our mission is to help future-ready individuals build a personal intelligence system for clearer living, smarter work, and long-term value creation.", "我们的使命，是帮助未来个体建立个人智能系统，更清醒地生活，更聪明地工作，更长期地创造价值。")}</h2>
          <p>{t(lang, "We want to become a library of personal intelligence assets: not disposable posts, but knowledge you can return to for years.", "我们希望成为一座个人智能资产的图书馆：不是一次性的内容，而是多年后仍可重温的知识。")}</p>
          <dl className="family">
            <div><dt>Malttrix｜梦萃</dt><dd>{t(lang, "The group behind the brands.", "各品牌背后的集团。")}</dd></div>
            <div><dt>Immersation｜智枢阁</dt><dd>{t(lang, "Personal intelligence media: Body, Tool and Capital.", "个人智能媒体：身体、工具与资本。")}</dd></div>
            <div><dt><a href="https://healthyrecipelabs.com/">Healthy Recipe Labs</a></dt><dd>{t(lang, "Our food and kitchen brand, inside the Body pillar.", "我们的饮食与厨房品牌，隶属“身体”支柱。")}</dd></div>
          </dl>
        </div>
      </section>
    </main>
  );
}
