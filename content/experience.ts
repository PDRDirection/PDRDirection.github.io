import type { Experience } from "./types";

// 这里放的是真实的项目实践经历，键名沿用 company/role/period。
// 没有公司工作经历，就如实写成项目，不虚构雇主。
const experiences: Experience[] = [
  {
    company: "企业人事管理系统",
    role: "全栈开发 · 个人项目",
    period: "2026",
    bullets: [
      "Spring Boot 3 + MyBatis + MySQL，按 controller / service / mapper 三层拆分，覆盖部门、员工、考勤、薪资、请假等模块。",
      "管理端用原生 HTML / CSS / JavaScript 手写，接口统一 REST 风格，登录鉴权与权限校验集中在一处拦截。",
      "补齐 140 个自动化测试，配置 CI 与构建期校验；交付《启动使用说明书》《验收说明》两份文档，换台电脑照文档能跑起来。",
      "把数据库口令、JWT 密钥改成环境变量注入，代码开源前先过一遍密钥泄露检查。",
    ],
    link: "https://github.com/PDRDirection/PersonnelManagementSystem",
  },
  {
    company: "个人主页（本站）",
    role: "前端开发 · 个人项目",
    period: "2026",
    bullets: [
      "Next.js 16 + React 19 + TypeScript 静态导出，部署到 GitHub Pages，零服务器成本。",
      "内容与代码分离：所有资料放在 content/ 下，改文字不用碰组件；构建期校验 sitemap、canonical 与站内死链。",
      "140 个单元测试覆盖加载器、SEO 与页面组件，站内 10 个页面零死链，深色模式与响应式布局齐全。",
    ],
    link: "https://github.com/PDRDirection/PDRDirection.github.io",
  },
];

export default experiences;
