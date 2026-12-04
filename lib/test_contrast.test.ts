// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  blend,
  contrastRatio,
  luminance,
  parseHex,
  parseRgba,
  parseTokens,
} from "@/lib/contrast";

// 读真实的样式表：守护的是实际生效的令牌值，而不是测试里的一份副本
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

const THEMES = [":root", ".dark"] as const;

/** spec §6.1 要求两套主题都定义的令牌 */
const TOKENS = [
  "--background",
  "--surface",
  "--foreground",
  "--foreground-secondary",
  "--foreground-muted",
  "--border",
  "--accent",
  "--accent-soft",
  "--success",
  "--success-soft",
];

/** [文字色, 底色]：三档文字色与链接色各配两种底色，再加两种徽标的文字 / 底色 */
const PAIRS = [
  ["--foreground", "--background"],
  ["--foreground", "--surface"],
  ["--foreground-secondary", "--background"],
  ["--foreground-secondary", "--surface"],
  ["--foreground-muted", "--background"],
  ["--foreground-muted", "--surface"],
  ["--accent", "--background"],
  ["--accent", "--surface"],
  ["--success", "--success-soft"],
  ["--accent", "--accent-soft"],
];

describe("对比度计算（WCAG 相对亮度）", () => {
  test("parseHex 解析 #rrggbb", () => {
    expect(parseHex("#1d4ed8")).toEqual({ r: 29, g: 78, b: 216 });
  });

  test("parseRgba 解析 rgba(r, g, b, a)", () => {
    expect(parseRgba("rgba(96, 165, 250, 0.12)")).toEqual({
      r: 96,
      g: 165,
      b: 250,
      a: 0.12,
    });
  });

  test("不支持的颜色写法会抛错，而不是静默得到 NaN", () => {
    expect(() => parseHex("white")).toThrow();
    expect(() => parseRgba("rgb(0, 0, 0)")).toThrow();
  });

  test("luminance 等于 WCAG 定义的相对亮度", () => {
    expect(luminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1);
    expect(luminance({ r: 0, g: 0, b: 0 })).toBeCloseTo(0);
    // 纯红 / 绿 / 蓝的亮度就是各自的权重系数
    expect(luminance({ r: 255, g: 0, b: 0 })).toBeCloseTo(0.2126, 4);
    expect(luminance({ r: 0, g: 255, b: 0 })).toBeCloseTo(0.7152, 4);
    expect(luminance({ r: 0, g: 0, b: 255 })).toBeCloseTo(0.0722, 4);
    // 中灰必须先线性化：直接取 128/255 会得到约 0.5
    expect(luminance({ r: 128, g: 128, b: 128 })).toBeCloseTo(0.216, 3);
  });

  test("contrastRatio 黑白为 21:1，#767676 配白底为 4.54:1", () => {
    const white = { r: 255, g: 255, b: 255 };
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, white)).toBeCloseTo(21);
    // #767676 是白底上刚好达到 AA 的临界灰
    expect(contrastRatio({ r: 118, g: 118, b: 118 }, white)).toBeCloseTo(
      4.54,
      2,
    );
  });

  test("contrastRatio 与参数顺序无关，同色为 1", () => {
    const white = { r: 255, g: 255, b: 255 };
    const black = { r: 0, g: 0, b: 0 };
    expect(contrastRatio(white, black)).toBeCloseTo(21);
    expect(contrastRatio(white, white)).toBe(1);
  });

  test("blend 将半透明色合成到背景上", () => {
    const fg = { r: 96, g: 165, b: 250, a: 0.12 };
    const bg = { r: 9, g: 9, b: 11 };
    // 手算：0.12 × 前景 + 0.88 × 背景 = (19.44, 27.72, 39.68)，四舍五入到整数
    expect(blend(fg, bg)).toEqual({ r: 19, g: 28, b: 40 });
    // 两个端点：完全透明得到背景，完全不透明得到前景
    expect(blend({ ...fg, a: 0 }, bg)).toEqual(bg);
    expect(blend({ ...fg, a: 1 }, bg)).toEqual({ r: 96, g: 165, b: 250 });
  });

  test("parseTokens 只读取指定主题的规则块，并把 rgba 与该主题的 --background 混合", () => {
    // 同一个 rgba(0, 0, 0, 0.5)：叠在白底上是中灰，叠在黑底上仍是黑
    const fixture = `
      :root { --background: #ffffff; --tint: rgba(0, 0, 0, 0.5); }
      .dark { --background: #000000; --tint: rgba(0, 0, 0, 0.5); }
    `;
    expect(parseTokens(fixture, ":root")).toEqual({
      "--background": { r: 255, g: 255, b: 255 },
      "--tint": { r: 128, g: 128, b: 128 },
    });
    expect(parseTokens(fixture, ".dark")).toEqual({
      "--background": { r: 0, g: 0, b: 0 },
      "--tint": { r: 0, g: 0, b: 0 },
    });
  });
});

describe("设计令牌的 WCAG 对比度守护", () => {
  test.each(THEMES)("%s 定义了全部 10 个令牌", (selector) => {
    const tokens = parseTokens(css, selector);
    for (const name of TOKENS) {
      expect(tokens[name], `${selector} 缺少令牌 ${name}`).toBeDefined();
    }
  });

  test.each(THEMES)("%s 文字对比度 ≥ 4.5", (selector) => {
    const tokens = parseTokens(css, selector);
    for (const [text, backdrop] of PAIRS) {
      const ratio = contrastRatio(tokens[text], tokens[backdrop]);
      expect(
        ratio,
        `${selector}：${text} 配 ${backdrop}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});
