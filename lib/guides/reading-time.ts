/**
 * 阅读时长估算：CJK 字符按 300 字/分钟、英文单词按 200 词/分钟。
 * 为什么单独算两类：中文没有空格，按"词"数不可行，必须按字符数；
 * 英文按字符数会严重高估（一个单词平均 5+ 字符）。
 */

/** 是否算作 CJK 字符：CJK 统一表意文字 + 常用中文标点范围 */
function isCjkChar(char: string): boolean {
  const code = char.codePointAt(0) ?? 0;
  return (
    (code >= 0x4e00 && code <= 0x9fff) || // CJK 统一表意文字
    (code >= 0x3400 && code <= 0x4dbf) || // 扩展 A
    (code >= 0x3000 && code <= 0x303f) || // CJK 标点
    (code >= 0xff00 && code <= 0xffef) // 全角符号
  );
}

/** 提取正文中的 CJK 字符数与英文单词数 */
function countUnits(markdown: string): { cjkChars: number; words: number } {
  let cjkChars = 0;
  let words = 0;
  let inWord = false;
  for (const char of markdown) {
    if (isCjkChar(char)) {
      cjkChars += 1;
      inWord = false; // 中文字符是单词边界
    } else if (/[A-Za-z0-9]/.test(char)) {
      if (!inWord) {
        words += 1;
        inWord = true;
      }
    } else {
      inWord = false;
    }
  }
  return { cjkChars, words };
}

/** 估算阅读分钟数：向上取整，最少 1 分钟（哪怕正文很短） */
export function estimateReadingMinutes(markdown: string): number {
  const { cjkChars, words } = countUnits(markdown);
  const minutes = cjkChars / 300 + words / 200;
  return Math.max(1, Math.ceil(minutes));
}
