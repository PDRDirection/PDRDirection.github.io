import { describe, expect, test } from "vitest";
// @vitest-environment node
import { isInternalUrl, extractUrls, findBrokenLinks } from "./internal-links.mjs";

/** 内存文件系统的工厂：让 findBrokenLinks 可单测，不碰真实磁盘 */
function makeIo(files: Record<string, string>) {
  return {
    exists: (relPath: string) => relPath in files,
    readHtml: (relPath: string) => files[relPath] ?? null,
  };
}

describe("isInternalUrl", () => {
  test("test_isInternalUrl", () => {
    expect(isInternalUrl("/guides")).toBe(true);
    expect(isInternalUrl("sub/page.html")).toBe(true);
    expect(isInternalUrl("https://example.com")).toBe(false);
    expect(isInternalUrl("//cdn.example.com/x.js")).toBe(false);
    expect(isInternalUrl("mailto:a@b.com")).toBe(false);
    expect(isInternalUrl("tel:123456")).toBe(false);
    expect(isInternalUrl("#anchor")).toBe(false);
  });
});

describe("extractUrls", () => {
  test("pulls_href_and_src", () => {
    const html = '<a href="/x">1</a><img src="/y.png"><a href="https://e.com">2</a>';
    expect(extractUrls(html)).toEqual(["/x", "/y.png", "https://e.com"]);
  });
});

describe("findBrokenLinks", () => {
  test("test_missing_image_src_is_reported", () => {
    const pages = [{ file: "index.html", html: '<img src="/images/guides/missing.svg">' }];
    const broken = findBrokenLinks(pages, makeIo({ "index.html": pages[0].html }));
    expect(broken).toEqual([
      { source: "index.html", url: "/images/guides/missing.svg", reason: "missing-asset" },
    ]);
  });

  test("test_anchor_to_missing_id_is_reported", () => {
    const pages = [{ file: "index.html", html: '<a href="/about.html#team">x</a>' }];
    const io = makeIo({ "index.html": pages[0].html, "about.html": "<p>no id here</p>" });
    const broken = findBrokenLinks(pages, io);
    expect(broken).toEqual([{ source: "index.html", url: "/about.html#team", reason: "missing-anchor" }]);
  });

  test("test_relative_and_directory_urls_resolve", () => {
    const pages = [
      { file: "guides/a.html", html: '<a href="../guides">list</a><a href="/hobbies/">hub</a>' },
    ];
    const io = makeIo({
      "guides/a.html": pages[0].html,
      "guides.html": "<p>list</p>",
      "hobbies/index.html": "<p>hobbies</p>",
    });
    expect(findBrokenLinks(pages, io)).toEqual([]);
  });

  test("test_query_string_is_stripped_before_resolving", () => {
    const pages = [{ file: "index.html", html: '<a href="/guides?tag=%E5%92%96%E5%95%A1">x</a>' }];
    const io = makeIo({ "index.html": pages[0].html, "guides.html": "<p></p>" });
    expect(findBrokenLinks(pages, io)).toEqual([]);
  });

  test("test_external_and_mailto_are_ignored", () => {
    const pages = [
      { file: "index.html", html: '<a href="https://x.com/a">1</a><a href="mailto:a@b.c">2</a>' },
    ];
    expect(findBrokenLinks(pages, makeIo({ "index.html": pages[0].html }))).toEqual([]);
  });

  test("test_clean_site_returns_empty", () => {
    const pages = [
      { file: "index.html", html: '<a href="/about">1</a><img src="/img.png">' },
      { file: "about.html", html: '<a href="#top">top</a>' },
    ];
    const io = makeIo({
      "index.html": pages[0].html,
      "about.html": '<h1 id="top">hi</h1><img src="/img.png">',
      "img.png": "binary",
    });
    expect(findBrokenLinks(pages, io)).toEqual([]);
  });

  test("missing_page_is_reported", () => {
    const pages = [{ file: "index.html", html: '<a href="/ghost-page">x</a>' }];
    const broken = findBrokenLinks(pages, makeIo({ "index.html": pages[0].html }));
    expect(broken).toEqual([{ source: "index.html", url: "/ghost-page", reason: "missing-file" }]);
  });
});
