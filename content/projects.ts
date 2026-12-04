// ⚠️ 示例数据，请替换为你的真实资料
import type { Project } from "./types";

const projects: Project[] = [
  {
    name: "命令行笔记工具",
    description:
      "在终端里管理 Markdown 笔记的命令行工具，支持标签、全文搜索与自动提交到 Git 仓库。",
    tech: ["Python", "SQLite", "Click"],
    links: [
      { label: "源码", href: "https://github.com/yourname/notes-cli" },
      {
        label: "使用说明",
        href: "https://github.com/yourname/notes-cli#readme",
      },
    ],
    featured: true,
  },
  {
    name: "个人主页",
    description:
      "你正在看的这个网站：静态生成、支持深色模式，把简历、攻略与资源收纳在一处。",
    tech: ["Next.js", "TypeScript", "Tailwind CSS"],
    links: [{ label: "源码", href: "https://github.com/yourname/homepage" }],
  },
  {
    name: "轻量日志采集代理",
    description:
      "资源占用很低的日志采集代理，单机每秒可处理 10 万条日志，支持断点续传。",
    tech: ["C++", "CMake", "Protobuf"],
    links: [{ label: "源码", href: "https://github.com/yourname/loglite" }],
  },
];

export default projects;
