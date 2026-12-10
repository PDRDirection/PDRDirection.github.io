import { describe, expect, test } from "vitest";
import { personJsonLd, buildSitemapEntries, buildRobotsRules } from "./seo";
import type { MetadataRoute } from "next";
import site from "@/content/site";
import profile from "@/content/profile";

describe("personJsonLd", () => {
  test("test_personJsonLd_contains_identity_fields", () => {
    const jsonLd = personJsonLd(site, profile);
    expect(jsonLd["@type"]).toBe("Person");
    expect(jsonLd.name).toBe(profile.name);
    expect(jsonLd.url).toBe(site.url);
    expect(jsonLd.email).toBe(profile.email);
    // sameAs 是社交主页数组，顺序与 profile.socials 一致
    expect(jsonLd.sameAs).toEqual(profile.socials.map((s) => s.href));
  });
});

/** 最小攻略元信息：sitemap 只关心 slug 与日期 */
const guideMetas = [
  { slug: "build-homepage-with-nextjs", date: "2026-11-20" },
  { slug: "draft-example", date: "2026-12-01" },
] as unknown as import("@/content/types").GuideMeta[];

describe("buildSitemapEntries", () => {
  test("test_sitemap_contains_static_routes_and_guides", () => {
    const entries = buildSitemapEntries(site, guideMetas);
    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain("https://example.com/");
    expect(urls).toContain("https://example.com/guides");
    expect(urls).toContain("https://example.com/hobbies");
    expect(urls).toContain("https://example.com/guides/build-homepage-with-nextjs");
    // 攻略页带 lastModified（取攻略日期）
    const guideEntry = entries.find((e) => e.url.endsWith("build-homepage-with-nextjs"));
    expect(guideEntry?.lastModified).toBeDefined();
  });
});

describe("buildRobotsRules", () => {
  test("test_robots_points_to_sitemap", () => {
    const robots = buildRobotsRules(site);
    expect(robots.sitemap).toBe("https://example.com/sitemap.xml");
    // 允许全部抓取、无 disallow
    expect(robots.rules).toEqual(
      expect.arrayContaining([expect.objectContaining({ allow: "/" })]),
    );
  });
});
