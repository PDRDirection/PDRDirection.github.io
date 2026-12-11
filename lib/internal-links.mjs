/**
 * 站内死链检查的核心纯函数：不碰磁盘，IO 由调用方注入——CLI 与单测共用一套逻辑。
 * .mjs 由 node 直跑，不能带 TS 类型注解；消费方自行断言类型。
 */

/** 是否站内链接：/ 开头或相对路径；排除外链、协议链接、纯锚点 */
export function isInternalUrl(url) {
  if (/^https?:\/\//.test(url)) return false;
  if (url.startsWith("//")) return false;
  if (url.startsWith("mailto:")) return false;
  if (url.startsWith("tel:")) return false;
  if (url.startsWith("#")) return false;
  return url.length > 0;
}

/** 提取所有 href / src 的值（顺序即出现顺序） */
export function extractUrls(html) {
  const urls = [];
  const re = /(?:href|src)="([^"]*)"/g;
  let match;
  while ((match = re.exec(html)) !== null) urls.push(match[1]);
  return urls;
}

/**
 * 单个链接的解析规则：
 * - 剥离 ?query 与 #fragment 后再解析（fragment 另查锚点）
 * - / 开头 → 相对站点根；相对 → 相对当前页面目录
 * - 无扩展名依次尝试 <path>.html、<path>/index.html
 * - HTML 目标还要检查 fragment 对应的 id 是否存在
 */
export function resolveLink(url, currentPage) {
  const withoutHash = url.split("#")[0];
  const withoutQuery = withoutHash.split("?")[0];
  const anchor = url.includes("#") ? url.split("#")[1] : "";
  const dir = currentPage.includes("/")
    ? currentPage.slice(0, currentPage.lastIndexOf("/"))
    : "";
  const raw0 = withoutQuery.startsWith("/")
    ? withoutQuery.slice(1)
    : `${dir}/${withoutQuery}`.replace(/^\//, "");
  // 相对路径归一化：消除 a/../b 中的 . 与 ..（否则 ../guides 解析成物理上不存在的路径）
  const segments = [];
  for (const part of raw0.split("/")) {
    if (part === "." || part === "") continue;
    if (part === "..") segments.pop();
    else segments.push(part);
  }
  const raw = segments.join("/");
  const candidates = [];
  if (raw.endsWith(".html") || /\.[a-z0-9]+$/i.test(raw)) {
    candidates.push(raw); // 已有扩展名：页面或资产（svg/zip/pdf）
  } else {
    candidates.push(`${raw}.html`, raw === "" ? "index.html" : `${raw}/index.html`);
  }
  return { anchor, candidates };
}

export function findBrokenLinks(pages, io) {
  const broken = [];
  const checked = new Set(); // 同一 (source,url) 只报一次
  for (const page of pages) {
    for (const url of extractUrls(page.html)) {
      if (!isInternalUrl(url)) continue;
      const key = `${page.file}|${url}`;
      if (checked.has(key)) continue;
      checked.add(key);

      const { anchor, candidates } = resolveLink(url, page.file);
      const target = candidates.find((candidate) => io.exists(candidate));
      if (!target) {
        // 无扩展名候选 → 页面缺失；带资产扩展名 → 资产缺失
        const reason = candidates[0].endsWith(".html") ? "missing-file" : "missing-asset";
        broken.push({ source: page.file, url, reason });
        continue;
      }
      // fragment 检查：目标 HTML 必须含 id="fragment"
      if (anchor && /\.html$/i.test(target)) {
        const html = io.readHtml(target);
        if (!html || !html.includes(`id="${anchor}"`)) {
          broken.push({ source: page.file, url, reason: "missing-anchor" });
        }
      }
    }
  }
  return broken;
}
