#!/usr/bin/env node
// 站内死链检查 CLI：遍历 out/**/*.html，把结果打印成人类可读的报告。
// 退出码即 CI 信号：0 = 全绿，1 = 有死链。
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { findBrokenLinks } from "../lib/internal-links.mjs";

const outDir = process.argv[2] ?? "out";

/** 递归收集全部 HTML 文件（相对 outDir 的路径，用 / 分隔） */
function collectHtmlFiles(dir, base = "") {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const rel = base ? `${base}/${entry}` : entry;
    if (statSync(full).isDirectory()) files.push(...collectHtmlFiles(full, rel));
    else if (entry.endsWith(".html")) files.push(rel);
  }
  return files;
}

const htmlFiles = collectHtmlFiles(outDir);
const pages = htmlFiles.map((file) => ({
  file,
  html: readFileSync(join(outDir, file), "utf8"),
}));

// IO 适配器：相对 out 根检查存在性（含资产与目录 index）
const io = {
  exists: (relPath) => existsSync(join(outDir, relPath)),
  readHtml: (relPath) => {
    try {
      return readFileSync(join(outDir, relPath), "utf8");
    } catch {
      return null;
    }
  },
};

const broken = findBrokenLinks(pages, io);

const REASONS = {
  "missing-file": "页面不存在",
  "missing-asset": "资源文件不存在",
  "missing-anchor": "锚点 id 不存在",
};

if (broken.length === 0) {
  const totalLinks = pages.reduce((sum, page) => sum + page.html.split(/href=|src=/).length - 1, 0);
  console.log(`✓ ${pages.length} 个页面，站内链接全部有效`);
  process.exit(0);
} else {
  console.log(`✗ 发现 ${broken.length} 条死链：`);
  for (const item of broken) {
    console.log(`  ${item.source} -> ${item.url}（${REASONS[item.reason] ?? item.reason}）`);
  }
  process.exit(1);
}
