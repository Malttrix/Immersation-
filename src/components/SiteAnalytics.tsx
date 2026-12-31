import { useEffect, useState } from "react";
import { secureFetch } from "../lib/security-api";

interface Row { name: string; item: string; source: string | null; viewport: string | null; total: number }
const LABELS: Record<string, [string, string]> = {
  page_view: ["Page views", "页面浏览"], essay_open: ["Essays opened", "打开文章"], essay_read: ["Essays read past halfway", "读过一半"],
  cta_click: ["Main link clicks", "主要链接点击"], product_view: ["Product page views", "产品页浏览"], book_card_click: ["Book card clicks", "书籍卡片点击"], sample_open: ["Reading Room opened", "打开阅读室"],
  newsletter_signup: ["Newsletter sign-ups", "订阅"], checkout_start: ["Checkouts started", "开始结账"], purchase_confirmed: ["Purchases confirmed", "确认购买"], delivery_opened: ["Downloads opened", "下载成功"], delivery_failed: ["Downloads failed", "下载失败"], support_view: ["Support page views", "支持页浏览"],
};

/** Counts recorded by the website over the last 30 days. Nothing here is estimated. */
export default function SiteAnalytics({ lang }: { lang: "en" | "zh" }) {
  const [rows, setRows] = useState<Row[] | null>(null), [problem, setProblem] = useState("");
  useEffect(() => {
    secureFetch("/api/admin/site-events").then(async r => { const body = await r.json(); if (!r.ok) throw new Error(body.message); setRows(body.rows); })
      .catch(e => setProblem(e.message || "Analytics could not be loaded."));
  }, []);
  const n = lang === "en" ? 0 : 1;
  const total = (name: string, only?: (r: Row) => boolean) => (rows || []).filter(r => r.name === name && (!only || only(r))).reduce((sum, r) => sum + Number(r.total), 0);
  const essays = Object.entries((rows || []).filter(r => r.name === "essay_open").reduce<Record<string, number>>((all, r) => ({ ...all, [r.item]: (all[r.item] || 0) + Number(r.total) }), {})).sort((a, b) => b[1] - a[1]);
  return (
    <div className="space-y-8">
      <header><h2 className="font-serif text-2xl text-[#1A2F24]">{["Website activity, last 30 days", "近 30 天网站数据"][n]}</h2><p className="text-sm text-stone-600 mt-1">{["Counted without cookies or personal data. Visitors who ask not to be tracked aren’t counted.", "不使用 Cookie 或个人数据；选择不被跟踪的访客不计入。"][n]}</p></header>
      {problem ? <p role="alert" className="border border-amber-300 bg-amber-50 p-4 text-sm">{problem}</p> : !rows ? <p role="status">{["Loading…", "加载中…"][n]}</p> : <>
        <dl className="grid grid-cols-2 lg:grid-cols-5 gap-px bg-[#D8D2C6] border border-[#D8D2C6]">
          {Object.entries(LABELS).map(([key, label]) => <div key={key} className="bg-[#F9F5EE] p-4"><dt className="text-sm text-stone-600">{label[n]}</dt><dd className="font-sans text-2xl tabular-nums text-[#1A2F24] mt-1">{total(key).toLocaleString()}</dd></div>)}
        </dl>
        <section><h3 className="font-serif text-lg mb-2">{["Essays", "文章"][n]}</h3>
          {essays.length === 0 ? <p className="text-sm text-stone-600">{["No essays opened yet.", "暂无打开记录。"][n]}</p> :
          <table className="w-full text-sm text-left"><thead><tr className="border-b border-[#D8D2C6]"><th className="py-2 font-medium">{["Essay", "文章"][n]}</th><th className="py-2 text-right font-medium">{["Opened", "打开"][n]}</th><th className="py-2 text-right font-medium">{["Read past halfway", "读过一半"][n]}</th></tr></thead>
            <tbody>{essays.map(([slug, opened]) => <tr key={slug} className="border-b border-[#D8D2C6]/60"><td className="py-2">{slug}</td><td className="py-2 text-right tabular-nums">{opened}</td><td className="py-2 text-right tabular-nums">{total("essay_read", r => r.item === slug)}</td></tr>)}</tbody></table>}
        </section>
      </>}
    </div>
  );
}
