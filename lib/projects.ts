import type { Project } from "@/content/types";

/**
 * 项目筛选：featured 优先（保持原相对顺序），其余项目跟在后面，最后截断到 limit。
 * 为什么不稳定排序会出 bug：截断发生在排序之后，顺序抖动会导致首页展示的项目随机变化。
 */
export function selectProjects(items: Project[], limit: number): Project[] {
  const featured = items.filter((item) => item.featured);
  const rest = items.filter((item) => !item.featured);
  return [...featured, ...rest].slice(0, limit);
}
