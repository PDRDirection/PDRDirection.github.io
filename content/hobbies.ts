// ⚠️ 示例数据，请替换为你的真实资料
import type { Hobby } from "./types";

const hobbies: Hobby[] = [
  {
    name: "摄影",
    emoji: "📷",
    description: "周末带着相机在城市里散步，喜欢拍清晨的光线和街角的细节。",
    // 与攻略的标签对应：点击"相关攻略"会打开按该标签筛选的攻略列表
    guideTag: "摄影",
  },
  {
    name: "徒步",
    emoji: "🥾",
    description: "每年挑两三条路线走走，最远的一次在山里待了四天。",
  },
  {
    name: "手冲咖啡",
    emoji: "☕",
    description: "早晨的一杯手冲是一天的开关，正在练习每次都冲出同一个味道。",
    guideTag: "咖啡",
  },
  {
    name: "阅读",
    emoji: "📚",
    description: "科幻小说和技术史读得最多，读完喜欢写几句摘记。",
  },
];

export default hobbies;
