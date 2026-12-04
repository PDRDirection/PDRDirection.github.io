// ⚠️ 示例数据，请替换为你的真实资料
import type { Profile } from "./types";

const profile: Profile = {
  name: "林川",
  avatar: "/images/avatar.svg",
  title: "软件开发工程师 · Python / C++ / JavaScript",
  // 用 \n 分行，渲染时按行拆开显示
  headline: "把复杂的问题拆简单，\n把简单的事情做扎实。",
  summary:
    "你好，我是林川。平时用 Python、C++ 和 JavaScript 做工具与 Web 应用，喜欢把踩过的坑整理成别人也能看懂的攻略。",
  about: [
    "我是一名软件开发工程师，日常主要用 Python 写工具和数据处理脚本，用 C++ 维护对性能要求高的模块，也会用 JavaScript 和 TypeScript 做 Web 前端。",
    "我更在意把东西做扎实：先弄清楚问题的边界，再选最简单的方案，配上测试，留下文档。比起堆功能，我更愿意把一个小功能做到让人用得顺手。",
    "工作之余，我会把值得记录的问题整理成教程和资源放到这个网站上——既是给自己的备忘，也希望恰好帮到搜索而来的你。",
  ],
  stats: [
    { value: "6 年", label: "开发经验" },
    { value: "20+", label: "交付过的项目" },
    { value: "30+", label: "写下的技术笔记" },
  ],
  email: "hello@example.com",
  resumeUrl: "/resume.pdf",
  socials: [
    { label: "GitHub", href: "https://github.com/yourname" },
    { label: "知乎", href: "https://www.zhihu.com/people/yourname" },
    { label: "掘金", href: "https://juejin.cn/user/yourname" },
  ],
};

export default profile;
