import { afterEach, describe, expect, test } from "vitest";
// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadAllGuides, getAdjacentGuides, toGuideMeta } from "./loader";
import type { GuideMeta } from "@/content/types";
import { ContentValidationError } from "./validate";

/** 每个用例自备临时目录，写真实 fixture 文件，避免 mock fs 的脆弱性 */
function makeFixtureDir(): { guidesDir: string; publicDir: string; root: string } {
  const root = mkdtempSync(join(tmpdir(), "guides-test-"));
  const guidesDir = join(root, "guides");
  const publicDir = join(root, "public");
  mkdirSync(guidesDir, { recursive: true });
  mkdirSync(publicDir, { recursive: true });
  return { guidesDir, publicDir, root };
}

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

/** 最小合法 frontmatter；正文给足 CJK 字数以测阅读时长 */
function guideFile(frontmatter: string, body = "正".repeat(300)): string {
  return `---\n${frontmatter}\n---\n\n${body}\n`;
}

const TUTORIAL_FM = (date: string, extra = "") =>
  `title: 测试攻略\ntype: tutorial\ncategory: tech\ntags: [Next.js]\ndate: ${date}\nsummary: 一篇用于测试的攻略\n${extra}`;

describe("loadAllGuides", () => {
  test("test_loads_all_guides_sorted_by_date_desc", async () => {
    const { guidesDir, publicDir, root } = makeFixtureDir();
    roots.push(root);
    writeFileSync(join(guidesDir, "old.mdx"), guideFile(TUTORIAL_FM("2026-01-05")));
    writeFileSync(join(guidesDir, "new.mdx"), guideFile(TUTORIAL_FM("2026-11-20")));
    writeFileSync(join(guidesDir, "mid.mdx"), guideFile(TUTORIAL_FM("2026-06-01")));
    const guides = await loadAllGuides({ guidesDir, publicDir });
    expect(guides.map((g) => g.slug)).toEqual(["new", "mid", "old"]);
  });

  test("same_day_sorted_by_slug_asc", async () => {
    const { guidesDir, publicDir, root } = makeFixtureDir();
    roots.push(root);
    writeFileSync(join(guidesDir, "b.mdx"), guideFile(TUTORIAL_FM("2026-01-01")));
    writeFileSync(join(guidesDir, "a.mdx"), guideFile(TUTORIAL_FM("2026-01-01")));
    const guides = await loadAllGuides({ guidesDir, publicDir });
    expect(guides.map((g) => g.slug)).toEqual(["a", "b"]);
  });

  test("test_drafts_excluded_by_default_and_included_on_demand", async () => {
    const { guidesDir, publicDir, root } = makeFixtureDir();
    roots.push(root);
    writeFileSync(join(guidesDir, "published.mdx"), guideFile(TUTORIAL_FM("2026-01-01")));
    writeFileSync(join(guidesDir, "wip.mdx"), guideFile(TUTORIAL_FM("2026-02-02", "draft: true")));
    const published = await loadAllGuides({ guidesDir, publicDir });
    expect(published.map((g) => g.slug)).toEqual(["published"]);
    const all = await loadAllGuides({ guidesDir, publicDir, includeDrafts: true });
    expect(all).toHaveLength(2);
  });

  test("test_resource_meta_carries_download_size", async () => {
    const { guidesDir, publicDir, root } = makeFixtureDir();
    roots.push(root);
    const fm = [
      "title: 资源包",
      "type: resource",
      "category: tech",
      "tags: [CMake]",
      "date: 2026-03-03",
      "summary: 一个资源",
      "downloads:",
      '  - label: 本地包',
      "    href: /downloads/ok.zip",
      '    size: "2 KB"',
      '  - label: 外链',
      "    href: https://example.com/x",
      "    external: true",
    ].join("\n");
    writeFileSync(join(guidesDir, "res.mdx"), guideFile(fm));
    // frontmatter 里声明了本地下载文件，fixture 必须真实存在（校验器会查 public/）
    mkdirSync(join(publicDir, "downloads"), { recursive: true });
    writeFileSync(join(publicDir, "downloads", "ok.zip"), "zip");
    const guides = await loadAllGuides({ guidesDir, publicDir });
    expect(guides[0].downloadSize).toBe("2 KB");
    expect(guides[0].readingMinutes).toBeGreaterThanOrEqual(1);
  });

  test("test_invalid_content_throws_with_all_errors", async () => {
    const { guidesDir, publicDir, root } = makeFixtureDir();
    roots.push(root);
    // 两篇都缺 title → 两条错误都要出现在异常里，而不是第一个就中断
    writeFileSync(
      join(guidesDir, "bad1.mdx"),
      guideFile("type: tutorial\ncategory: tech\ntags: [x]\ndate: 2026-01-01\nsummary: s"),
    );
    writeFileSync(
      join(guidesDir, "bad2.mdx"),
      guideFile("type: tutorial\ncategory: tech\ntags: [x]\ndate: 2026-01-01\nsummary: s"),
    );
    await expect(loadAllGuides({ guidesDir, publicDir })).rejects.toThrow(ContentValidationError);
    try {
      await loadAllGuides({ guidesDir, publicDir });
    } catch (error) {
      expect((error as ContentValidationError).errors).toHaveLength(2);
      expect((error as ContentValidationError).errors[0]).toContain("bad1.mdx");
    }
  });

  test("frontmatter_date_stays_string_and_invalid_date_rejected", async () => {
    const { guidesDir, publicDir, root } = makeFixtureDir();
    roots.push(root);
    // 2026-02-30 不是真实日期；CORE_SCHEMA 下保持字符串，校验器必须拒绝
    writeFileSync(join(guidesDir, "bad-date.mdx"), guideFile(TUTORIAL_FM("2026-02-30")));
    await expect(loadAllGuides({ guidesDir, publicDir })).rejects.toThrow(/日期/);
  });

  test("headings_and_related_guides_are_enriched", async () => {
    const { guidesDir, publicDir, root } = makeFixtureDir();
    roots.push(root);
    const body = "## 准备\n\n### 安装\n\n## 使用\n";
    writeFileSync(join(guidesDir, "a.mdx"), guideFile(TUTORIAL_FM("2026-01-01", "related: [b]"), body));
    writeFileSync(join(guidesDir, "b.mdx"), guideFile(TUTORIAL_FM("2026-02-02", "related: [a]"), body));
    const guides = await loadAllGuides({ guidesDir, publicDir });
    const a = guides.find((g) => g.slug === "a")!;
    expect(a.headings).toEqual([
      { depth: 2, text: "准备", id: "准备" },
      { depth: 3, text: "安装", id: "安装" },
      { depth: 2, text: "使用", id: "使用" },
    ]);
    expect(a.relatedGuides.map((g) => g.slug)).toEqual(["b"]);
  });
});

describe("相邻攻略", () => {
  test("test_adjacent_guides_edges", () => {
    const metas = [
      { slug: "newest", date: "2026-11-20" },
      { slug: "middle", date: "2026-06-01" },
      { slug: "oldest", date: "2026-01-05" },
    ] as unknown as GuideMeta[];
    // 列表按日期倒序：prev 是更新的一篇，next 是更旧的一篇
    expect(getAdjacentGuides("oldest", [...metas]).next).toBeNull();
    expect(getAdjacentGuides("newest", [...metas]).prev).toBeNull();
    const mid = getAdjacentGuides("middle", [...metas]);
    expect(mid.prev?.slug).toBe("newest");
    expect(mid.next?.slug).toBe("oldest");
  });
});

describe("toGuideMeta", () => {
  test("strips_body_and_keeps_meta_fields", async () => {
    const { guidesDir, publicDir, root } = makeFixtureDir();
    roots.push(root);
    writeFileSync(join(guidesDir, "solo.mdx"), guideFile(TUTORIAL_FM("2026-04-04")));
    const [record] = await loadAllGuides({ guidesDir, publicDir });
    const meta = toGuideMeta(record);
    expect(meta).not.toHaveProperty("body");
    expect(meta).not.toHaveProperty("headings");
    expect(meta.slug).toBe("solo");
    expect(meta.readingMinutes).toBeGreaterThanOrEqual(1);
  });
});
