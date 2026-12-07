import { describe, expect, test } from "vitest";
// @vitest-environment node
import { extractHeadings } from "./headings";

describe("标题提取", () => {
  test("test_extracts_h2_and_h3_with_slugs", async () => {
    const md = [
      "# 一级标题（应忽略）",
      "",
      "## 第一个二级",
      "",
      "### 三级标题",
      "",
      "## 第二个二级",
      "",
    ].join("\n");
    const headings = await extractHeadings(md);
    expect(headings).toEqual([
      { depth: 2, text: "第一个二级", id: "第一个二级" },
      { depth: 3, text: "三级标题", id: "三级标题" },
      { depth: 2, text: "第二个二级", id: "第二个二级" },
    ]);
  });

  test("test_duplicate_headings_get_suffix", async () => {
    const md = "## 重复\n\n## 重复\n";
    const headings = await extractHeadings(md);
    expect(headings[0].id).toBe("重复");
    expect(headings[1].id).toBe("重复-1");
  });

  test("test_ignores_h1_and_code_blocks", async () => {
    // 代码块里的 "## x" 是代码内容，不是标题
    const md = "```md\n## 代码块里的假标题\n```\n\n# 真·一级（忽略）\n\n## 真标题\n";
    const headings = await extractHeadings(md);
    expect(headings).toHaveLength(1);
    expect(headings[0].text).toBe("真标题");
  });
});
