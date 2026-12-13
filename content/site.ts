// ⚠️ 示例数据，请替换为你的真实资料
import type { SiteConfig } from "./types";

const site: SiteConfig = {
  title: "林川 · 个人主页",
  description:
    "软件开发工程师林川的个人主页：工作与项目经历、技术教程与实用资源，以及工作之外的爱好。",
  // 站点正式地址（用于 canonical / sitemap / OG）
  url: "https://pdrdirection.github.io",
  locale: "zh-CN",
  nav: [
    { label: "关于", href: "#about" },
    { label: "经历", href: "#experience" },
    { label: "项目", href: "#projects" },
    { label: "攻略", href: "/guides" },
    { label: "爱好", href: "/hobbies" },
  ],
  guidesHeading: "攻略 & 资源",
  guidesIntro: "踩过的坑写成教程，常用的工具整理成资源——每一篇都是亲手验证过的。",
  hobbiesHeading: "工作之外",
  hobbiesIntro: "键盘之外，这些事情让我保持好奇心。",
  contactHeading: "想聊聊？随时找我。",
};

export default site;
