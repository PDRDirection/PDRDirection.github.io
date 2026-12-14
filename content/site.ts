// ⚠️ 示例数据，请替换为你的真实资料
import type { SiteConfig } from "./types";

const site: SiteConfig = {
  title: "PDRDirection · 前端 / 后端 / 测试",
  description:
    "PDRDirection 的个人主页：计算机应用技术专业，用 Spring Boot 与 Next.js 交付过两个完整项目。完整项目、技术笔记与简历都在这里。",
  // 站点正式地址（用于 canonical / sitemap / OG）
  url: "https://pdrdirection.github.io",
  locale: "zh-CN",
  nav: [
    { label: "关于", href: "#about" },
    { label: "经历", href: "#experience" },
    { label: "项目", href: "#projects" },
    { label: "笔记", href: "/guides" },
    { label: "在学", href: "/hobbies" },
  ],
  guidesHeading: "技术笔记",
  guidesIntro: "把自己真正踩过的坑写下来——没亲手验证过的东西，这里不写。",
  hobbiesHeading: "正在补的功课",
  hobbiesIntro: "不比别人聪明，就把缺的那几块一块一块补上。",
  experienceHeading: "项目经历",
  contactHeading: "有活要人干？先聊聊。",
};

export default site;
