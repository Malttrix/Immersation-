import { useRef, type MouseEvent, type ReactNode } from "react";
import { Cover, PILLARS } from "../HomeView";
import PillarMark, { type PillarId } from "./PillarMark";
import Ridge from "./Ridge";
import { reducedMotion } from "./InkLandscape";
import { useSectionProgress } from "./useScrollFX";

type Lang = "en" | "zh";
const t = (lang: Lang, en: string, zh: string) => (lang === "en" ? en : zh);
const text = (value: any, lang: Lang): string => (value && typeof value === "object" ? value[lang] || value.en || value.zh || "" : value || "");
const seedOf = (key: string) => [...key].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 89, 7) + 3;
const pillarOf = (id: unknown): PillarId | null => (id === "body" || id === "tool" || id === "capital" ? id : null);

/** Three full-height doors that filter a list by pillar. */
export function PillarPick({ lang, selected, onPick }: { lang: Lang; selected: string; onPick: (id: PillarId) => void }) {
  return (
    <div className="pick bleed" id="pillar-cards">
      {PILLARS.map(p => (
        <button key={p.id} type="button" className={`pick-door is-${p.id}`} aria-pressed={selected === p.id} onClick={() => onPick(p.id)}>
          <PillarMark id={p.id} tone={p.id === "tool" ? "light" : "ink"} echo />
          <span><strong>{p.name[lang]}</strong><em>{p.title[lang]}</em><small>{p.text[lang]}</small></span>
        </button>
      ))}
    </div>
  );
}

/** A dark valley that holds a page's key topics beside the pillar's mark. */
export function TopicField({ id, lang, heading, topics }: { id: PillarId; lang: Lang; heading: string; topics: { title: any; desc: any }[] }) {
  return (
    <section className={`topics bleed is-${id}`}>
      <Ridge seed={id === "body" ? 12 : id === "tool" ? 33 : 57} color="#1A2F24" className="topics-top" />
      <div className="ix-wrap">
        <div className="topics-side"><PillarMark id={id} tone="light" echo /><h2>{heading}</h2></div>
        <ul>{topics.map((x, i) => <li key={i}><h3>{text(x.title, lang)}</h3><p>{text(x.desc, lang)}</p></li>)}</ul>
      </div>
      <Ridge seed={id === "body" ? 64 : id === "tool" ? 77 : 85} color="#F4F1EB" trees={false} className="topics-end" />
    </section>
  );
}

export interface Story { key: string; title: any; excerpt?: any; category?: any; date?: any; readTime?: any; cover?: string; coverAlt?: any; pillar?: string; href?: string; onOpen: () => void }

function Open({ story, className, children }: { story: Story; className: string; children: ReactNode }) {
  const open = (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); story.onOpen(); };
  return story.href ? <a className={className} href={story.href} onClick={open}>{children}</a> : <button type="button" className={className} onClick={() => story.onOpen()}>{children}</button>;
}

/** One story across the full width; its cover moves slower than the page. */
export function LeadStory({ story, lang, action }: { story: Story; lang: Lang; action: string }) {
  const box = useRef<HTMLDivElement>(null);
  useSectionProgress(box, () => {
    const el = box.current; if (!el || reducedMotion()) return;
    const b = el.getBoundingClientRect(); el.style.setProperty("--slide", ((b.top + b.height / 2 - innerHeight / 2) / innerHeight).toFixed(3));
  });
  return (
    <div ref={box} className="lead bleed">
      <Open story={story} className="lead-link">
        <Cover article={story} lang={lang} seed={seedOf(story.key)} />
        <span className="lead-copy ix-wrap">
          <span className="story-meta">{[text(story.category, lang), text(story.date, lang), text(story.readTime, lang)].filter(Boolean).join(" · ")}</span>
          <span className="lead-title" role="heading" aria-level={2}>{text(story.title, lang)}</span>
          <span className="lead-excerpt">{text(story.excerpt, lang)}</span>
          <span className="lead-go">{action}</span>
        </span>
      </Open>
    </div>
  );
}

/** Stories as wide rows: picture, then words. */
export function StoryRows({ stories, lang }: { stories: Story[]; lang: Lang }) {
  return (
    <ul className="stories" id="archive-list">
      {stories.map(s => {
        const pillar = pillarOf(s.pillar);
        return (
          <li key={s.key}>
            <Open story={s} className="story">
              <span className="story-art"><Cover article={s} lang={lang} seed={seedOf(s.key)} />{pillar && <PillarMark id={pillar} size={40} tone="light" className="story-mark" />}</span>
              <span className="story-copy">
                <span className="story-title" role="heading" aria-level={3}>{text(s.title, lang)}</span>
                <span className="story-excerpt">{text(s.excerpt, lang)}</span>
                <span className="story-meta">{[text(s.category, lang), text(s.date, lang), text(s.readTime, lang)].filter(Boolean).join(" · ")}</span>
              </span>
            </Open>
          </li>
        );
      })}
    </ul>
  );
}

/** Night valley behind a sign-up form. */
export function NightValley() {
  return <div className="valley" aria-hidden="true"><i /><b /><b /><b /><b /><Ridge seed={21} color="#2F4A3D" trees={false} /><Ridge seed={45} color="#1C3127" /><Ridge seed={68} color="#0E1A14" /></div>;
}

/** Four kinds of thing under one sky: the sun crosses the band from dawn to night. */
export function Kinds({ items, lang, seed }: { items: { title: any; desc: any }[]; lang: Lang; seed: number }) {
  return (
    <section className="kinds bleed">
      <ul>{items.slice(0, 4).map((x, i) => <li key={i}><i /><h3>{text(x.title, lang)}</h3><p>{text(x.desc, lang)}</p></li>)}</ul>
      <Ridge seed={seed} color="rgba(26, 47, 36, .34)" trees={false} className="kinds-far" />
      <Ridge seed={seed + 11} color="#1A2F24" className="kinds-near" />
    </section>
  );
}

/** Where the Body pillar meets the kitchen: one short introduction to the sister brand. */
export function KitchenNote({ lang }: { lang: Lang }) {
  return (
    <aside className="kitchen bleed" aria-label="Healthy Recipe Labs">
      <div className="ix-wrap">
        <img src="/healthy-recipe-labs-logo.webp" width={720} height={255} alt="Healthy Recipe Labs" loading="lazy" decoding="async" />
        <div>
          <h2>{t(lang, "We explain why. Our kitchen shows how.", "我们讲清为什么，厨房告诉你怎么做。")}</h2>
          <p>{t(lang, "Healthy Recipe Labs is the food and kitchen brand from Immersation, inside the Body pillar. It turns what you read here into recipes, meal plans and kitchen tools.", "Healthy Recipe Labs 是 Immersation｜智枢阁 旗下的饮食与厨房品牌，隶属“身体”支柱。它把你在这里读到的原理，变成食谱、餐单与厨房工具。")}</p>
          <a className="ix-link" href="https://healthyrecipelabs.com/">{t(lang, "Visit Healthy Recipe Labs", "访问 Healthy Recipe Labs（英文网站）")}</a>
        </div>
      </div>
    </aside>
  );
}
