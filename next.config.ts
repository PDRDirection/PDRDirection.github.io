import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  // 整站构建为 out/ 下的纯静态 HTML，可部署到任意静态托管
  output: "export",
  // 目录式路径（/guides/ 而非 /guides.html）：GitHub Pages / Nginx 等静态托管可直接命中
  trailingSlash: true,
  // 静态导出没有图片优化服务，图片预先压缩后原样输出
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Turbopack 下 remark / rehype 插件只能用字符串声明（带选项时用元组）：
// JavaScript 函数无法传给 Rust 侧
const withMDX = createMDX({
  options: {
    // remark-frontmatter 只负责识别 YAML frontmatter 并把它排除在正文之外；
    // frontmatter 里的数据仍由加载器用 gray-matter 读取
    remarkPlugins: ["remark-gfm", "remark-frontmatter"],
    rehypePlugins: [
      "rehype-slug",
      [
        "@shikijs/rehype",
        {
          themes: { light: "github-light", dark: "github-dark" },
          defaultColor: false,
        },
      ],
    ],
  },
});

export default withMDX(nextConfig);
