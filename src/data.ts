export interface CardItem {
  id: string;
  title: { en: string; zh: string };
  tagline?: { en: string; zh: string };
  description: { en: string; zh: string };
  category?: { en: string; zh: string };
  readTime?: { en: string; zh: string };
  coverColor?: string;
  borderColor?: string;
  textColor?: string;
  accentColor?: string;
  price?: number;
  html5FlipbookUrl?: string;
  epubSourceUrl?: string;
}

export interface NavigationItem {
  label: { en: string; zh: string };
  href: string;
}

export const navigationLinks: (NavigationItem & { children?: NavigationItem[] })[] = [
  { label: { en: "Essays", zh: "文章" }, href: "/articles", children: [
    { label: { en: "All essays", zh: "全部文章" }, href: "/articles" },
    { label: { en: "Newsletter", zh: "信札" }, href: "/newsletter" },
    { label: { en: "Editorial Intelligence", zh: "编辑型智能内容" }, href: "/editorial-intelligence" }
  ] },
  { label: { en: "Pillars", zh: "三大支柱" }, href: "/pillars", children: [
    { label: { en: "Mindfulness Health & Longevity", zh: "正念健康与长寿" }, href: "/pillars/mindfulness-health-longevity" },
    { label: { en: "AI Automation", zh: "AI 自动化" }, href: "/pillars/ai-automation" },
    { label: { en: "Wealth Cognition", zh: "财富认知" }, href: "/pillars/wealth-cognition" }
  ] },
  { label: { en: "About", zh: "关于" }, href: "/about-us" }
];

export const productBooks: CardItem[] = [
  {
    id: "starter-kit",
    title: { en: "Personal Intelligence Starter Kit", zh: "个人智能启动工具包" },
    tagline: { en: "Your cognitive operating system.", zh: "你的认知操作系统" },
    description: { en: "Organize, connect, and evolve. A comprehensive starter kit to offload mental strain and optimize information intake.", zh: "整理、连接与演进。全方位脑力卸载工具，优化信息摄入，构筑个人专属知识库。" },
    coverColor: "bg-[#1A2F24]",
    borderColor: "border-[#1A2F24]",
    textColor: "text-[#F4F1EB]",
    accentColor: "text-[#B69A6B]",
    price: 0
  },
  {
    id: "workflow-playbook",
    title: { en: "The Calm AI Workflow Playbook", zh: "从容 AI 工作流指南" },
    tagline: { en: "AI-enhanced tools that integrate and elevate.", zh: "系统化的人机协同实操手册" },
    description: { en: "Reduce friction and expand personal leverage through step-by-step smart workflows that automate repetitive labor.", zh: "以静制动。通过模块化工作流模版 and 精细指导，大幅削减重复性劳动，释放智识杠杆。" },
    coverColor: "bg-[#F4F1EB]",
    borderColor: "border-[#D8D2C6]",
    textColor: "text-[#1C1C1C]",
    accentColor: "text-[#8B5A44]",
    price: 19.00
  },
  {
    id: "longevity-reset",
    title: { en: "Mindfulness Health & Longevity Reset", zh: "正念健康与长寿重置" },
    tagline: { en: "Reset your nervous system for long-term vitality.", zh: "让人类处理器保持长期稳定运行" },
    description: { en: "A plain guide to steadier sleep, recovery and stress. In preparation.", zh: "关于稳定睡眠、恢复与压力的简明指南。筹备中。" },
    coverColor: "bg-[#8B5A44]",
    borderColor: "border-[#8B5A44]",
    textColor: "text-[#F4F1EB]",
    accentColor: "text-[#E8DDCF]",
    price: 19.00,
  },
  {
    id: "wealth-frameworks",
    title: { en: "Wealth Cognition Frameworks", zh: "财富认知框架" },
    tagline: { en: "Calm frameworks to compound long-term assets.", zh: "财富首先是一种认知能力" },
    description: { en: "Develop slow, disciplined judgment around asset allocation, risk control, and compounding value across market cycles.", zh: "培养穿越市场周期的冷静资本直觉。关于资产配置、风险透视与长期复利的系统化思考底座。" },
    coverColor: "bg-[#1C1C1C]",
    borderColor: "border-[#1C1C1C]",
    textColor: "text-[#F4F1EB]",
    accentColor: "text-[#B69A6B]",
    price: 19.00
  }
];

export const footerContent = {
  slogan: {
    en: "Immersation ｜ 智枢阁",
    zh: "Immersation ｜ 智枢阁"
  },
  subSlogan: {
    en: "Immerse the focus. Upgrade the mind.",
    zh: "沉浸专注，心智跃迁。"
  },
  affiliation: {
    en: "Immersation is a Personal Intelligence Media & Digital Publishing Brand by Malttrix｜梦萃, built on Mindfulness Health & Longevity, AI Automation, and Wealth Cognition.",
    zh: "Immersation ｜ 智枢阁 是 Malttrix ｜ 梦萃 旗下的个人智能媒体与数字出版品牌，构建于正念健康与长寿、AI 自动化以及财富认知三大基石之上。"
  },
  columns: [
    {
      title: { en: "Read", zh: "阅读" },
      links: [
        { label: { en: "Essays", zh: "文章" }, href: "/articles" },
        { label: { en: "Newsletter", zh: "信札" }, href: "/newsletter" },
        { label: { en: "Reading Room", zh: "阅读室" }, href: "/reading-room" }
      ]
    },
    {
      title: { en: "Explore", zh: "探索" },
      links: [
        { label: { en: "The three pillars", zh: "三大支柱" }, href: "/pillars" },
        { label: { en: "Digital publishing", zh: "数字出版" }, href: "/products/digital-publishing" },
        { label: { en: "AI toolkits", zh: "AI 工具包" }, href: "/products/ai-toolkits" },
        { label: { en: "Wealth frameworks", zh: "财富框架" }, href: "/products/wealth-frameworks" },
        { label: { en: "Audio", zh: "音频" }, href: "/products/audio-experiences" }
      ]
    },
    {
      title: { en: "Help", zh: "帮助" },
      links: [
        { label: { en: "About", zh: "关于" }, href: "/about-us" },
        { label: { en: "Support", zh: "支持" }, href: "/support" },
        { label: { en: "Refunds", zh: "退款" }, href: "/refund-policy" },
        { label: { en: "Privacy", zh: "隐私" }, href: "/privacy-policy" },
        { label: { en: "Terms", zh: "条款" }, href: "/terms-of-use" },
        { label: { en: "Disclaimer", zh: "免责声明" }, href: "/disclaimer" }
      ]
    }
  ]
};
