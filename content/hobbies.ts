// ⚠️ 示例数据，请替换为你的真实资料
import type { Hobby } from "./types";

const hobbies: Hobby[] = [
  {
    name: "摄影",
    emoji: "📷",
    description: "周末带着相机在城市里散步，喜欢拍清晨的光线和街角的细节。",
    // 示例站点中没有"摄影"标签的攻略，所以不设 guideTag（设了会导致爱好页链接空结果）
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
