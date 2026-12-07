import { describe, expect, test } from "vitest";
// @vitest-environment node
import { loadAllGuides } from "@/lib/guides/loader";
import { existsSync } from "node:fs";
import { join } from "node:path";

describe("示例攻略完整性", () => {
  test("test_all_guides_pass_validation", async () => {
    // 含草稿共 5 篇；校验器已经把任何格式问题挡在这里
    const guides = await loadAllGuides({ includeDrafts: true });
    expect(guides).toHaveLength(5);
  });

  test("test_each_guide_has_body_and_headings", async () => {
    const guides = await loadAllGuides({ includeDrafts: true });
    for (const guide of guides) {
      expect(guide.body.trim().length).toBeGreaterThan(0);
      expect(guide.headings.length).toBeGreaterThan(0);
      expect(guide.readingMinutes).toBeGreaterThanOrEqual(1);
    }
  });

  test("test_tutorial_has_resources_and_resource_has_downloads", async () => {
    const guides = await loadAllGuides({ includeDrafts: true });
    const tutorials = guides.filter((g) => g.type === "tutorial");
    const resources = guides.filter((g) => g.type === "resource");
    expect(tutorials.length).toBeGreaterThanOrEqual(3);
    expect(resources.length).toBeGreaterThanOrEqual(1);
    // 技术类教程提供配套资源；生活类（如咖啡）与草稿不在此要求内
    const techTutorials = tutorials.filter((g) => g.category === "tech" && g.draft !== true);
    for (const t of techTutorials) {
      expect(t.resources ?? []).not.toHaveLength(0);
    }
    for (const r of resources) expect(r.downloads ?? []).not.toHaveLength(0);
  });

  test("test_local_download_files_exist_in_public", async () => {
    const guides = await loadAllGuides({ includeDrafts: true });
    const publicDir = join(process.cwd(), "public");
    for (const guide of guides) {
      const items = [...(guide.resources ?? []), ...(guide.downloads ?? [])];
      for (const item of items) {
        if (item.external) continue; // 外链不检查本地
        expect(item.href.startsWith("/")).toBe(true);
        expect(existsSync(join(publicDir, item.href.slice(1)))).toBe(true);
      }
      if (guide.cover) {
        expect(existsSync(join(publicDir, guide.cover.slice(1)))).toBe(true);
      }
    }
  });

  test("every_hobby_guide_tag_resolves_to_a_published_guide", async () => {
    // 爱好卡片的"相关攻略"链接按标签筛选；每个 guideTag 必须至少命中一篇已发布攻略
    const hobbies = (await import("@/content/hobbies")).default;
    const guides = await loadAllGuides({ includeDrafts: true });
    for (const hobby of hobbies) {
      if (!hobby.guideTag) continue;
      const matches = guides.filter(
        (g) => g.draft !== true && g.tags.includes(hobby.guideTag as string),
      );
      expect(matches.length, `爱好「${hobby.name}」的 guideTag "${hobby.guideTag}" 没有对应攻略`).toBeGreaterThan(0);
    }
  });
});
