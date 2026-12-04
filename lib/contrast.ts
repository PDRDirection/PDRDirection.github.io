/**
 * WCAG 对比度计算——守护 app/globals.css 里的设计令牌。
 * 改动颜色导致文字 / 底色对比度低于 4.5:1 时，lib/test_contrast.test.ts 会失败。
 */

/** sRGB 颜色，各通道为 0–255 的整数 */
export type Rgb = { r: number; g: number; b: number };

/** 带不透明度的颜色，a 为 0–1 */
export type Rgba = Rgb & { a: number };

const HEX_PATTERN = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const RGBA_PATTERN =
  /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d*\.?\d+)\s*\)$/;

export function parseHex(value: string): Rgb {
  const match = HEX_PATTERN.exec(value);
  if (!match) throw new Error(`无法解析十六进制颜色（只支持 #rrggbb）：${value}`);
  return {
    r: parseInt(match[1], 16),
    g: parseInt(match[2], 16),
    b: parseInt(match[3], 16),
  };
}

export function parseRgba(value: string): Rgba {
  const match = RGBA_PATTERN.exec(value);
  if (!match) throw new Error(`无法解析 rgba 颜色（只支持 rgba(r, g, b, a)）：${value}`);
  return {
    r: Number(match[1]),
    g: Number(match[2]),
    b: Number(match[3]),
    a: Number(match[4]),
  };
}

/**
 * 把半透明前景合成到不透明背景上，结果四舍五入为整数——
 * 浏览器最终也以 8 位整数渲染，取整后的值才是实际参与对比度计算的颜色。
 */
export function blend(fg: Rgba, bg: Rgb): Rgb {
  const mix = (front: number, back: number) =>
    Math.round(front * fg.a + back * (1 - fg.a));
  return { r: mix(fg.r, bg.r), g: mix(fg.g, bg.g), b: mix(fg.b, bg.b) };
}

/** WCAG 2.x 相对亮度：先把 sRGB 分量线性化，再按固定权重求和 */
export function luminance({ r, g, b }: Rgb): number {
  const linear = (channel: number) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG 对比度，取值 1–21，与参数顺序无关；正文要求 ≥ 4.5 */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * 取出指定主题（`:root` 或 `.dark`）规则块里的 `--name: value` 声明。
 * `rgba(...)` 先与同一主题的 `--background` 混合——浏览器里它总是叠在页面底色上显示的。
 */
export function parseTokens(
  css: string,
  selector: ":root" | ".dark",
): Record<string, Rgb> {
  const declarations = readDeclarations(css, selector);
  const background = parseHex(declarations["--background"]);
  const tokens: Record<string, Rgb> = {};
  for (const [name, value] of Object.entries(declarations)) {
    tokens[name] = value.startsWith("#")
      ? parseHex(value)
      : blend(parseRgba(value), background);
  }
  return tokens;
}

function readDeclarations(css: string, selector: string): Record<string, string> {
  // 选择器前面只能是行首、空白或上一个块的结束，避免把 `a.dark {` 这类复合选择器误认成主题块
  const pattern = `(?:^|[\\s{};])${selector.replace(".", "\\.")}\\s*\\{([^}]*)\\}`;
  const block = css.match(new RegExp(pattern))?.[1];
  if (!block) throw new Error(`样式表中找不到 ${selector} 的规则块`);

  const declarations: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    declarations[name] = value.trim();
  }
  return declarations;
}
