import PillarMark, { type PillarId } from "./fx/PillarMark";
import { essayDate } from "./HomeView";

type Lang = "en" | "zh";
const CHAPTERS: { id: PillarId; href: string; en: { name: string; title: string; line: string; topics: string[] }; zh: { name: string; title: string; line: string; topics: string[] } }[] = [
  { id: "body", href: "/pillars/mindfulness-health-longevity",
    en: { name: "Body", title: "Mindfulness Health & Longevity", line: "Build a stable foundation through sleep, recovery, focus, stress regulation, and long-term vitality.", topics: ["Sleep reset", "Stress recovery", "Focus training", "Energy management", "Cognitive longevity"] },
    zh: { name: "身体", title: "正念健康与长寿管理", line: "通过睡眠、恢复、专注、压力调节与长期活力，建立稳定的根基。", topics: ["睡眠修复", "压力恢复", "专注训练", "精力管理", "认知长寿"] } },
  { id: "tool", href: "/pillars/ai-automation",
    en: { name: "Tool", title: "AI Automation", line: "Use intelligent workflows, prompts, and systems to reduce friction and expand personal leverage.", topics: ["Workflow design", "Prompt systems", "Research workflows", "Writing workflows", "Personal operating systems"] },
    zh: { name: "工具", title: "AI 自动化", line: "以智能工作流、提示词与系统减少摩擦，放大个人杠杆。", topics: ["工作流设计", "提示词系统", "研究流程", "写作流程", "个人操作系统"] } },
  { id: "capital", href: "/pillars/wealth-cognition",
    en: { name: "Capital", title: "Wealth Cognition", line: "Develop calm long-term judgment around money, risk, value, and sustainable wealth building.", topics: ["Risk reflection", "Market cycles", "Asset allocation", "Behavioral finance", "Decision frameworks"] },
    zh: { name: "资本", title: "财富认知", line: "围绕金钱、风险、价值与可持续财富，培养冷静的长期判断。", topics: ["风险反思", "市场周期", "资产配置", "行为金融", "决策框架"] } },
];

/** Three full screens that stack like sheets of paper, joined by one line. */
export default function PillarsView({ lang, articles = [] }: { lang: Lang; articles?: any[]; [key: string]: unknown }) {
  return (
    <main className="chapters">
      {CHAPTERS.map(c => {
        const x = c[lang], essays = articles.filter(a => a.pillar === c.id).slice(0, 2);
        return (
          <section key={c.id} className={`chapter is-${c.id}`}>
            <div className="ix-wrap">
              <div className="chapter-art"><PillarMark id={c.id} tone={c.id === "tool" ? "light" : "ink"} echo /></div>
              <div className="chapter-copy">
                <h2>{x.name}</h2>
                <strong>{x.title}</strong>
                <p>{x.line}</p>
                <ul>{x.topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
                {essays.length > 0 && <div className="chapter-essays">{essays.map(a => <a key={a.slug || a.id} href={`/articles/${a.slug || a.id}`}>{a.title[lang]}<small>{essayDate(a, lang)}</small></a>)}</div>}
                <a className={`ix-btn ${c.id === "tool" ? "ix-btn-light" : "ix-btn-solid"}`} href={c.href}>{lang === "en" ? `Explore ${x.name}` : `探索${x.name}`}</a>
              </div>
            </div>
          </section>
        );
      })}
      <section className="chapters-end ix-wrap">
        <h2>{lang === "en" ? "Each one makes the next easier." : "每一处稳固，都让下一步更容易。"}</h2>
        <p>{lang === "en" ? "Rest gives you attention. Attention lets you build better tools. Better tools give you time to think about the long term, and long-term thinking protects your rest." : "休息带来专注，专注造就更好的工具，更好的工具留出时间思考长远，而长远的思考守护你的休息。"}</p>
      </section>
    </main>
  );
}
