/**
 * The single place that decides whether a buy button may appear.
 * `on_sale` comes from the server (SALES_OPEN_PRODUCTS); anything else is shown as not for sale.
 */
export default function NotOnSale({ lang, book, onBuy }: { lang: "en" | "zh"; book?: any; onBuy?: (id: string) => void }) {
  if (book?.on_sale === true && onBuy) {
    return (
      <button type="button" className="ix-btn ix-btn-solid" onClick={() => onBuy(book.id)}>
        {lang === "en" ? "Buy" : "购买"} · US${Number(book.price).toFixed(2)}
      </button>
    );
  }
  if (book && Number(book.price) === 0) return <p className="not-on-sale">{lang === "en" ? "Free to read. If the pages don’t appear, reload this page." : "免费阅读。若页面未显示，请刷新重试。"}</p>;
  return (
    <p className="not-on-sale">
      <span>{lang === "en" ? "Not on sale yet." : "尚未开售。"}</span>{" "}
      <a href="/newsletter">{lang === "en" ? "Get an email when it is" : "开售时邮件通知我"}</a>
    </p>
  );
}
