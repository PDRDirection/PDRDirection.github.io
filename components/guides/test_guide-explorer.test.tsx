import { describe, expect, test, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GuideExplorer } from "./GuideExplorer";
import type { GuideMeta, GuideCategory } from "@/content/types";

/** 覆盖 type/category/tags 的样例集；筛选断言都基于它 */
const guides: GuideMeta[] = [
  { slug: "t1", title: "教程一", type: "tutorial", category: "tech", categoryName: "技术", tags: ["Next.js"], date: "2026-11-20", summary: "s1", readingMinutes: 5 },
  { slug: "t2", title: "咖啡教程", type: "tutorial", category: "life", categoryName: "生活", tags: ["咖啡"], date: "2026-09-05", summary: "s2", readingMinutes: 3 },
  { slug: "r1", title: "资源一", type: "resource", category: "tech", categoryName: "技术", tags: ["CMake"], date: "2026-08-18", summary: "s3", readingMinutes: 1 },
];
const categories: GuideCategory[] = [
  { slug: "tech", name: "技术" },
  { slug: "life", name: "生活" },
];

beforeEach(() => {
  window.history.replaceState(null, "", "/guides");
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/guides");
});

describe("GuideExplorer", () => {
  test("test_explorer_shows_all_guides_initially", () => {
    render(<GuideExplorer guides={guides} categories={categories} />);
    expect(screen.getByText("教程一")).toBeInTheDocument();
    expect(screen.getByText("咖啡教程")).toBeInTheDocument();
    expect(screen.getByText("资源一")).toBeInTheDocument();
  });

  test("test_explorer_filters_by_type_click", async () => {
    const user = userEvent.setup();
    render(<GuideExplorer guides={guides} categories={categories} />);
    await user.click(screen.getByRole("button", { name: "资源" }));
    expect(screen.getByText("资源一")).toBeInTheDocument();
    expect(screen.queryByText("教程一")).toBeNull();
  });

  test("test_explorer_reads_initial_filter_from_url", () => {
    window.history.replaceState(null, "", "/guides?type=resource");
    render(<GuideExplorer guides={guides} categories={categories} />);
    expect(screen.getByText("资源一")).toBeInTheDocument();
    expect(screen.queryByText("教程一")).toBeNull();
  });

  test("test_explorer_shows_empty_state_and_reset", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "/guides?category=life");
    render(<GuideExplorer guides={guides} categories={categories} />);
    // 选"生活"分类后只剩咖啡教程；再点类型"资源"→ 组合条件无结果
    await user.click(screen.getByRole("button", { name: "资源" }));
    expect(screen.getByText(/没有匹配的攻略/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /清除筛选/ }));
    expect(screen.getByText("教程一")).toBeInTheDocument();
  });

  test("test_explorer_syncs_url_on_change", async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(window.history, "replaceState");
    render(<GuideExplorer guides={guides} categories={categories} />);
    await user.click(screen.getByRole("button", { name: "资源" }));
    expect(spy).toHaveBeenCalled();
    expect(window.location.search).toBe("?type=resource");
    // 清空后 URL 回到无 query
    await user.click(screen.getByRole("button", { name: "全部" }));
    expect(window.location.search).toBe("");
  });
});
