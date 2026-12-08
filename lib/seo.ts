import type { SiteConfig, Profile } from "@/content/types";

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
