import type { GuideMeta, GuideType } from "@/content/types";

/**
 * 攻略筛选的纯函数层：解析 URL 参数 → 过滤列表 → 反向生成 URL。
 * 全部无副作用，UI 组件（Task 19 的客户端筛选器）只管调用。
 */

export type GuideTypeFilter = GuideType | "all";

export interface FilterCriteria {
  /** 攻略类型；"all" 表示不限 */
  type: GuideTypeFilter;
  /** 分类 slug；空串表示不限（不做白名单——不存在的值筛出空列表即可，页面有兜底态） */
  category: string;
  /** 标签；空串表示不限 */
  tag: string;
}

export const EMPTY_FILTER: FilterCriteria = { type: "all", category: "", tag: "" };

/** 从 URL 查询串解析筛选条件；非法值一律回落，不抛错（URL 可被用户随意篡改） */
export function parseFilterCriteria(search: string): FilterCriteria {
  const params = new URLSearchParams(search);
  const rawType = params.get("type");
  // type 有明确白名单：只有 tutorial / resource 是合法值
  const type: GuideTypeFilter = rawType === "tutorial" || rawType === "resource" ? rawType : "all";
  const category = (params.get("category") ?? "").trim();
  const tag = (params.get("tag") ?? "").trim();
  return { type, category, tag };
}

/** 条件 → URL 查询串；空条件与 "all" 省略，保证 URL 干净 */
export function buildFilterQuery(criteria: FilterCriteria): string {
  const params = new URLSearchParams();
  if (criteria.type !== "all") params.set("type", criteria.type);
  if (criteria.category) params.set("category", criteria.category);
  if (criteria.tag) params.set("tag", criteria.tag);
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** 按条件过滤攻略列表；空条件返回原列表（新数组，不原地修改） */
export function filterGuides<T extends Pick<GuideMeta, "type" | "category" | "tags">>(
  guides: T[],
  criteria: FilterCriteria,
): T[] {
  return guides.filter((guide) => {
    if (criteria.type !== "all" && guide.type !== criteria.type) return false;
    if (criteria.category && guide.category !== criteria.category) return false;
    if (criteria.tag && !guide.tags.includes(criteria.tag)) return false;
    return true;
  });
}
