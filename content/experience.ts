// ⚠️ 示例数据，请替换为你的真实资料
import type { Experience } from "./types";

const experiences: Experience[] = [
  {
    company: "星河科技（示例公司）",
    role: "高级软件开发工程师",
    period: "2023.03 – 至今",
    bullets: [
      "负责内部数据平台的开发与维护，把每日批处理的耗时从 4 小时缩短到 40 分钟。",
      "搭建团队的持续集成流水线，单元测试覆盖率从 35% 提升到 80%。",
      "带过 3 名新同事，负责代码评审与入门文档。",
    ],
    link: "https://example.com",
  },
  {
    company: "云图数据（示例公司）",
    role: "软件开发工程师",
    period: "2020.07 – 2023.02",
    bullets: [
      "用 C++ 开发日志采集代理，单机每秒可处理 10 万条日志。",
      "为一个开源命令行工具贡献过两个版本，负责配置文件解析模块。",
    ],
  },
];

export default experiences;
