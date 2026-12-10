import type { MetadataRoute } from "next";
import { buildRobotsRules } from "@/lib/seo";
import site from "@/content/site";

// 静态导出要求 route 显式声明 force-static
export const dynamic = "force-static";

// 构建期生成 robots.txt
export default function robots(): MetadataRoute.Robots {
  return buildRobotsRules(site);
}
