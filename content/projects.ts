import type { Project } from "./types";

const projects: Project[] = [
  {
    name: "企业人事管理系统",
    description:
      "覆盖部门、员工、考勤、薪资、请假的企业内部系统。Spring Boot 分层后端 + 原生前端管理台，140 个自动化测试，附启动与验收文档。",
    tech: ["Spring Boot 3", "MyBatis", "MySQL", "JWT", "原生 HTML/CSS/JS"],
    links: [
      {
        label: "源码",
        href: "https://github.com/PDRDirection/PersonnelManagementSystem",
      },
      {
        label: "README",
        href: "https://github.com/PDRDirection/PersonnelManagementSystem/blob/main/README.md",
      },
    ],
    featured: true,
  },
  {
    name: "个人主页（本站）",
    description:
      "你正在看的这个站点：Next.js 静态导出、内容与代码分离、构建期校验 SEO 与死链，部署在 GitHub Pages。",
    tech: ["Next.js", "React 19", "TypeScript", "Tailwind CSS", "Vitest"],
    links: [
      {
        label: "源码",
        href: "https://github.com/PDRDirection/PDRDirection.github.io",
      },
      { label: "线上", href: "https://pdrdirection.github.io/" },
    ],
    cover: "/images/guides/cover-homepage.svg",
  },
];

export default projects;
