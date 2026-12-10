import type { MetadataRoute } from "next";
import type { SiteConfig, Profile, GuideMeta } from "@/content/types";

/**
 * Person 结构化数据（schema.org）：搜索引擎理解"这是谁的个人主页"的关键标记。
 * 只放确定字段——email 之外不猜 jobTitle（示例数据未定义职业头衔的规范写法）。
 */
export function personJsonLd(site: SiteConfig, profile: Profile): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: site.url,
    email: profile.email,
    sameAs: profile.socials.map((social) => social.href),
  };
}

/**
 * Article 结构化数据：攻略详情页给搜索引擎的元信息。
 * dateModified 只在有 updated 时输出——缺省时省略比填一个假值诚实。
 */
export function articleJsonLd(
  site: SiteConfig,
  guide: GuideMeta,
  url: string,
): Record<string, unknown> {
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.summary,
    datePublished: guide.date,
    url,
  };
  if (guide.updated) jsonLd.dateModified = guide.updated;
  return jsonLd;
}

/**
 * sitemap 条目：静态路由 + 每篇攻略。
 * lastModified 取攻略 date——让搜索引擎知道攻略的更新节奏。
 */
export function buildSitemapEntries(site: SiteConfig, guides: GuideMeta[]): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/guides`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${site.url}/hobbies`, changeFrequency: "monthly", priority: 0.5 },
  ];
  const guideRoutes: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: `${site.url}/guides/${guide.slug}`,
    lastModified: new Date(guide.date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  return [...staticRoutes, ...guideRoutes];
}

/** robots：允许全部抓取 + 指向 sitemap */
export function buildRobotsRules(site: SiteConfig): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
