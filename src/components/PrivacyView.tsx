import { ReactNode } from "react";
import { legal } from "../legal";

/** Describes only what this codebase does. Update it in the same change that adds a new provider. */
const en: [string, ReactNode][] = [
  ["Who we are", <p>Immersation｜智枢阁 is a publishing brand of Malttrix｜梦萃. Write to {legal.supportEmail} about anything on this page.</p>],
  ["What you give us", <ul><li><b>Newsletter:</b> your email address and any topics you tick.</li><li><b>Account:</b> your email address, and your name and picture if you sign in with Google.</li><li><b>Orders:</b> the product, amount, date, payment status and the email address you paid with. Stripe collects your card details. We never see or store the full number.</li><li><b>Messages:</b> whatever you write to our support address.</li></ul>],
  ["What the website records by itself", <><p>We count a small set of actions so we know which essays help: a page opening, an essay opening, an essay read past halfway, a link to a book or a product page, checkout starting and a newsletter sign-up. Each record holds the page address, the item, the language, the time and whether the screen was phone, tablet or desktop sized.</p><p>These records contain no name, email address, IP address, device identifier or cookie, so we can’t connect them to you or to each other. If your browser sends Do Not Track or Global Privacy Control, nothing is recorded.</p><p>Like most websites, our hosting provider keeps short technical logs, which include IP addresses, to run and protect the service.</p></>],
  ["Cookies and browser storage", <><p>We don’t use advertising or tracking cookies. If you start a purchase without signing in, one cookie links your order to your browser. If you sign in, your browser stores the session.</p><p>Your browser also keeps your bookmarks, your reading place and copies of essays for faster loading. That stays on your device, and you can clear it in your browser settings.</p></>],
  ["Who handles data for us", <ul><li><b>Supabase:</b> accounts, orders and our database.</li><li><b>Vercel:</b> website hosting.</li><li><b>SendFox:</b> newsletter delivery.</li><li><b>Stripe:</b> payments.</li><li><b>Google:</b> sign-in, if you choose it, and the web fonts on our pages. Loading a font shares your IP address with Google.</li></ul>],
  ["What we don’t do", <p>We don’t sell your data, and we don’t share it with advertisers.</p>],
  ["Where data is processed", <p>These providers operate in several countries, so your data may be processed outside the country you live in.</p>],
  ["How long we keep it", <p>We keep your newsletter address until you unsubscribe or ask us to delete it, and your account until you ask us to close it. We keep order records for as long as tax and accounting law requires.</p>],
  ["Your choices", <><p>You can ask for a copy of your data, correct it, delete it or object to how we use it. Depending on where you live, laws such as the GDPR, the UK GDPR, the CCPA or Singapore’s PDPA may give you these rights and others, including the right to complain to your local regulator.</p><p>Write to {legal.supportEmail} from the address concerned so we can confirm it’s yours.</p></>],
  ["Children", <p>Immersation is written for adults. We don’t knowingly collect data from children under 13. If you think we have, tell us and we’ll delete it.</p>],
  ["Links to other websites", <p>Our essays link to other websites. Their own privacy policies apply once you leave ours.</p>],
  ["Changes", <p>When this policy changes, we update the date at the top.</p>],
];
const zh: [string, ReactNode][] = [
  ["我们是谁", <p>Immersation｜智枢阁 是 Malttrix｜梦萃 旗下的出版品牌。与本页有关的任何问题，请写信至 {legal.supportEmail}。</p>],
  ["你提供的信息", <ul><li><b>订阅：</b>邮箱地址，以及你勾选的主题。</li><li><b>账户：</b>邮箱地址；若使用 Google 登录，还包括姓名与头像。</li><li><b>订单：</b>产品、金额、日期、付款状态与付款邮箱。银行卡信息由 Stripe 收集，我们不会看到或保存完整卡号。</li><li><b>来信：</b>你写给支持邮箱的内容。</li></ul>],
  ["网站自动记录的内容", <><p>我们统计少量操作，以了解哪些文章有帮助：打开页面、打开文章、读过文章一半、点击书籍或产品链接、开始结账、订阅。每条记录仅包含页面地址、内容标识、语言、时间，以及屏幕属于手机、平板或桌面尺寸。</p><p>记录中没有姓名、邮箱、IP 地址、设备标识或 Cookie，因此无法与你或其他记录关联。若浏览器发送 Do Not Track 或 Global Privacy Control 信号，我们不作任何记录。</p><p>与多数网站一样，托管服务商会短期保留包含 IP 地址的技术日志，用于运行和保护服务。</p></>],
  ["Cookie 与浏览器存储", <><p>我们不使用广告或跟踪 Cookie。若未登录即开始购买，会有一个 Cookie 将订单与浏览器关联；若已登录，浏览器会保存登录状态。</p><p>浏览器还会保存书签、阅读位置与文章副本以加快加载。这些内容留在你的设备上，可在浏览器设置中清除。</p></>],
  ["为我们处理数据的服务商", <ul><li><b>Supabase：</b>账户、订单与数据库。</li><li><b>Vercel：</b>网站托管。</li><li><b>SendFox：</b>邮件发送。</li><li><b>Stripe：</b>付款。</li><li><b>Google：</b>你选择的 Google 登录，以及网页字体。加载字体时，Google 会收到你的 IP 地址。</li></ul>],
  ["我们不做的事", <p>我们不出售你的数据，也不与广告商共享。</p>],
  ["数据处理地点", <p>上述服务商在多个国家运营，因此你的数据可能在你居住地以外的国家处理。</p>],
  ["保存期限", <p>订阅邮箱保存至你退订或要求删除；账户保存至你要求关闭；订单记录按税务与会计法律要求的期限保存。</p>],
  ["你的选择", <><p>你可以索取、更正、删除个人数据，或反对我们的使用方式。依你所在地，GDPR、英国 GDPR、CCPA 或新加坡 PDPA 等法律可能赋予你这些及其他权利，包括向当地监管机构投诉。</p><p>请使用相关邮箱写信至 {legal.supportEmail}，以便我们核实。</p></>],
  ["儿童", <p>智枢阁面向成年读者。我们不会有意收集未满 13 岁儿童的数据；若你发现此类情况，请告知我们，我们会删除。</p>],
  ["其他网站的链接", <p>文章会链接至其他网站。离开本站后，适用对方的隐私政策。</p>],
  ["变更", <p>本政策更新时，我们会修改页面顶部的日期。</p>],
];

export default function PrivacyView({ lang }: { lang: "en" | "zh"; [key: string]: unknown }) {
  const rows = lang === "en" ? en : zh;
  return (
    <main className="legal-page ix-wrap">
      <nav aria-label={lang === "en" ? "On this page" : "本页目录"}>{rows.map(([title], i) => <a key={title} href={`#privacy-${i + 1}`}>{title}</a>)}</nav>
      <div>
        <p className="legal-date">{lang === "en" ? "Last updated" : "最后更新"}: {legal.updated[lang]}</p>
        {rows.map(([title, body], i) => <section key={title} id={`privacy-${i + 1}`}><h2>{title}</h2>{body}</section>)}
      </div>
    </main>
  );
}
