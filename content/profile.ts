import type { Profile } from "./types";

const profile: Profile = {
  name: "PDRDirection",
  avatar: "/images/avatar-pdr.svg",
  title: "前端 / 后端 / 测试 · Web 全栈方向",
  // 用 \n 分行，渲染时按行拆开显示
  headline: "先把事情做完，\n再把事情做好。",
  summary:
    "计算机应用技术专业。用 Spring Boot 和 Next.js 做过两个完整项目，从建表、写接口到页面、测试、上线都自己走了一遍。现在一边补基础，一边接小规模的开发活。",
  about: [
    "我学的专业是计算机应用技术。真正让我入门的是把项目从头做到尾：数据库建表、接口设计、页面渲染、自动化测试、部署上线，一条链路自己走一遍，比看十篇教程记得牢。",
    "第一套完整系统是企业人事管理系统（Spring Boot 3 + MyBatis + MySQL + 原生前端），覆盖部门、员工、考勤、薪资、请假等模块，接口按 REST 风格分层，鉴权用 JWT。做完之后我补了 140 个自动化测试和一份能照着做的启动文档——因为我不想交付一个「只有我这台电脑能跑」的东西。",
    "我也坦白：写代码时大量使用 AI 辅助。但每段生成的代码我都读、每个测试我都跑、每个模块为什么这么设计我都能讲清楚。工具可以提高速度，交付的责任不能外包。",
  ],
  stats: [
    { value: "2 个", label: "完整交付的项目" },
    { value: "140", label: "自动化测试用例" },
    { value: "10 个", label: "REST 接口模块" },
  ],
  email: "1143899710@qq.com",
  resumeUrl: "/resume.pdf",
  socials: [{ label: "GitHub", href: "https://github.com/PDRDirection" }],
};

export default profile;
