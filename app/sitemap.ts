import type { MetadataRoute } from "next";
import { buildSitemapEntries } from "@/lib/seo";
import { loadAllGuides, toGuideMeta } from "@/lib/guides/loader";
import site from "@/content/site";

// 静态导出要求 route 显式声明 force-static
export const dynamic = "force-static";

// 构建期生成：静态导出时 Next 会把它渲染成 sitemap.xml
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const guides = (await loadAllGuides()).map(toGuideMeta);
  return buildSitemapEntries(site, guides);
}
