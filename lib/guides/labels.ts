import type { GuideType } from "@/content/types";

/** 攻略类型的中文显示名；UI 层不硬编码文案 */
export const GUIDE_TYPE_LABEL: Record<GuideType, string> = {
  tutorial: "教程",
  resource: "资源",
};

/** 类型 Tab 取值（全部 / 教程 / 资源）——放这里而不是 GuideExplorer，避免组件间循环依赖 */
export const TYPE_TABS: Array<{ value: GuideType | "all"; label: string }> = [
  { value: "all", label: "全部" },
  { value: "tutorial", label: GUIDE_TYPE_LABEL.tutorial },
  { value: "resource", label: GUIDE_TYPE_LABEL.resource },
];
