import type { GuideCategory } from "@/content/types";

/**
 * 攻略分类的唯一定义处：新增分类 = 在这里加一行 + 写对应攻略。
 * 校验器把这里的 slug 集合作为合法值来源。
 */
export const guideCategories: GuideCategory[] = [
  { slug: "tech", name: "技术" },
  { slug: "study", name: "学习" },
  { slug: "life", name: "生活" },
];
