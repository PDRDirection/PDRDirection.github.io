import type { GuideType } from "@/content/types";

/** 攻略类型的中文显示名；UI 层不硬编码文案 */
export const GUIDE_TYPE_LABEL: Record<GuideType, string> = {
  tutorial: "教程",
  resource: "资源",
};
