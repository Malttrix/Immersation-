import { useEffect } from "react";
import { legal } from "../legal";
import { track } from "../lib/track";

export default function SupportView({ lang }: { lang: "en" | "zh" }) {
  useEffect(() => track("support_view"), []);
  const mail = (subject: string) => `mailto:${legal.supportEmail}?subject=${encodeURIComponent(subject)}`;
  const rows = lang === "en" ? [
    ["I bought a book and can’t open it", "Sign in with the same email address you paid with, then open your account to see your library. If it isn’t there, write to us with that email address and the date you paid. Never send card details.", "Problem with an order"],
    ["I want a refund", <>Write to us with the email address you paid with. What we refund is set out in our <a href="/refund-policy">refund terms</a>.</>, "Refund request"],
    ["I want my data removed", <>Tell us which email address to remove. Our <a href="/privacy-policy">Privacy Policy</a> lists what we hold.</>, "Remove my data"],
    ["I want to stop the emails", "Use the unsubscribe link in any newsletter, or ask us to do it.", "Unsubscribe"],
    ["An essay contains a mistake", "Send the essay title and what you believe is wrong. A source helps us check it faster.", "Correction"],
  ] as const : [
    ["我购买了书籍却无法打开", "请使用付款时的邮箱登录，然后在账户中查看书库。若仍未显示，请将该邮箱与付款日期发给我们。请勿发送银行卡信息。", "订单问题"],
    ["我想申请退款", <>请使用付款邮箱与我们联系。退款范围见<a href="/refund-policy">退款条款</a>。</>, "退款申请"],
    ["我想删除个人数据", <>请告诉我们需要删除的邮箱。我们持有的信息列于<a href="/privacy-policy">隐私政策</a>。</>, "删除个人数据"],
    ["我想停止接收邮件", "点击任意邮件中的退订链接，或请我们代为处理。", "退订"],
    ["文章中有错误", "请发送文章标题与你认为有误之处。附上来源可加快核对。", "更正"],
  ] as const;
  return (
    <main className="support-page ix-wrap">
      <a className="support-mail" href={mail(lang === "en" ? "Question for Immersation" : "咨询")}>{legal.supportEmail}</a>
      <div className="support-list">{rows.map(([q, a, subject]) => (
        <section key={subject}><h2>{q}</h2><p>{a}</p><a className="ix-link" href={mail(subject)}>{lang === "en" ? "Write to us" : "写信给我们"}</a></section>
      ))}</div>
      {legal.sellerName && legal.country && <p className="support-seller">{lang === "en" ? "Seller" : "销售方"}: {legal.sellerName}, {legal.country}</p>}
    </main>
  );
}
