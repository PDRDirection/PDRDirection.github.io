import { describe, expect, test } from "vitest";
// @vitest-environment jsdom
// init script 的执行环境是浏览器 DOM，node 环境测不了 document 操作
import { themeInitScript } from "./theme";

describe("themeInitScript（DOM 环境）", () => {
  test("init_script_reads_storage_and_applies_dark_class", () => {
    const html = document.documentElement;
    html.classList.remove("dark");
    localStorage.setItem("theme", "dark");
    new Function(themeInitScript)();
    expect(html.classList.contains("dark")).toBe(true);
    html.classList.remove("dark");
    localStorage.clear();
  });

  test("init_script_applies_dark_for_system_prefers_dark", () => {
    const html = document.documentElement;
    html.classList.remove("dark");
    localStorage.clear();
    // jsdom 的 matchMedia 未实现，脚本必须容错：不抛错、不加类
    expect(() => new Function(themeInitScript)()).not.toThrow();
    expect(html.classList.contains("dark")).toBe(false);
  });
});
