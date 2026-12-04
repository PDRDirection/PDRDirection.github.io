// @vitest-environment node
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { HOME_SECTION_IDS } from "@/lib/home-sections";
import profile from "@/content/profile";
import site from "@/content/site";

// 守护 content/ 里的示例配置能否被页面安全地直接使用
describe("站点配置完整性", () => {
  test("test_nav_anchors_reference_known_sections", () => {
    // 页内锚点必须对应首页上真实存在的板块，否则点击后页面不会有任何反应
    const anchors = site.nav
      .map((link) => link.href)
      .filter((href) => href.startsWith("#"));
    expect(anchors.length).toBeGreaterThan(0);
    for (const href of anchors) {
      expect(HOME_SECTION_IDS).toContain(href.slice(1));
    }
  });

  test("test_resume_file_exists", () => {
    // 简历地址必须是站内路径，且文件真实存在于 public/ 下，否则"下载简历"会得到 404
    expect(profile.resumeUrl.startsWith("/")).toBe(true);
    const filePath = fileURLToPath(
      new URL(`../public${profile.resumeUrl}`, import.meta.url),
    );
    expect(existsSync(filePath), `缺少文件：${filePath}`).toBe(true);
    expect(statSync(filePath).size).toBeGreaterThan(0);
  });

  test("test_social_links_are_absolute_urls", () => {
    // 社交链接一律写完整 URL：相对路径会被当成本站路径
    expect(profile.socials.length).toBeGreaterThan(0);
    for (const { href } of profile.socials) {
      expect(href).toMatch(/^https?:\/\//);
    }
  });
});
