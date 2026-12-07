import { describe, expect, test } from "vitest";
// @vitest-environment node
import {
  parseFilterCriteria,
  buildFilterQuery,
  filterGuides,
  EMPTY_FILTER,
} from "./filter";
import type { GuideMeta } from "@/content/types";

/** 构造只含筛选字段的假攻略（filterGuides 只依赖 type/category/tags） */
function fakeGuide(type: string, category: string, tags: string[]) {
  return { type, category, tags } as Pick<GuideMeta, "type" | "category" | "tags">;
}

describe("筛选纯函数", () => {
  const guides = [
    fakeGuide("tutorial", "tech", ["Next.js", "Tailwind"]),
    fakeGuide("tutorial", "life", ["咖啡"]),
    fakeGuide("resource", "tech", ["CMake"]),
  ];

  test("test_empty_filter_returns_all", () => {
    expect(filterGuides(guides, EMPTY_FILTER)).toHaveLength(3);
  });

  test("test_filters_by_type", () => {
    const result = filterGuides(guides, { ...EMPTY_FILTER, type: "resource" });
    expect(result).toHaveLength(1);
    expect(result[0].category).toBe("tech");
  });

  test("test_filters_by_category_and_tag_combined", () => {
    const result = filterGuides(guides, {
      type: "tutorial",
      category: "life",
      tag: "咖啡",
    });
    expect(result).toHaveLength(1);
    expect(result[0].tags).toContain("咖啡");
  });

  test("test_parseFilterCriteria_falls_back_on_invalid_values", () => {
    // 非法 type 回落为 all；category/tag 只去空白、不做白名单校验（不存在的值自然筛出空列表）
    const parsed = parseFilterCriteria("?type=weird&category=../../etc");
    expect(parsed).toEqual({ type: "all", category: "../../etc", tag: "" });
    // 对不存在的分类筛选：返回空数组而不是抛错
    expect(filterGuides(guides, parsed)).toEqual([]);
  });

  test("test_buildFilterQuery_round_trips", () => {
    const criteria = { type: "tutorial", category: "tech", tag: "Next.js" } as const;
    const query = buildFilterQuery(criteria);
    expect(query).toBe("?type=tutorial&category=tech&tag=Next.js");
    // 再解析回来应得到同样的条件
    expect(parseFilterCriteria(query)).toEqual(criteria);
  });

  test("test_buildFilterQuery_omits_empty_and_all", () => {
    expect(buildFilterQuery(EMPTY_FILTER)).toBe("");
    // type 为 "all" 时省略该参数
    expect(buildFilterQuery({ type: "all", category: "tech", tag: "" })).toBe("?category=tech");
  });
  test("test_parse_empty_and_garbage_search", () => {
    expect(parseFilterCriteria("")).toEqual(EMPTY_FILTER);
    expect(parseFilterCriteria("???")).toEqual(EMPTY_FILTER);
  });
});
