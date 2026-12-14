// ⚠️ 示例数据，请替换为你的真实资料
import type { Hobby } from "./types";

// 不编爱好。这一栏如实写"正在补的功课"，对客户来说比"喜欢摄影徒步"有用。
const hobbies: Hobby[] = [
  {
    name: "前端工程化",
    emoji: "⚛️",
    description:
      "把 React 与 Next.js 的构建、组件划分和测试一条链路吃透，目标是能独立接手一个页面的改造。",
  },
  {
    name: "后端接口设计",
    emoji: "🧱",
    description:
      "在真实项目里练 REST 分层、参数校验和鉴权，尽量让接口文档可以原样交给别人用。",
  },
  {
    name: "自动化测试",
    emoji: "🧪",
    description:
      "从写第一个断言开始，慢慢把「能跑起来」变成「改坏了会立刻被发现」。",
  },
  {
    name: "Git 与部署",
    emoji: "🚀",
    description:
      "养成小步提交、分支隔离、CI 校验的习惯，让每一次上线都能回退。",
  },
];

export default hobbies;
