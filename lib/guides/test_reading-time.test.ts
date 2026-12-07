import { describe, expect, test } from "vitest";
// @vitest-environment node
import { estimateReadingMinutes } from "./reading-time";

describe("阅读时长估算", () => {
  test("test_reading_time_counts_cjk_characters", () => {
    // 900 个汉字 ÷ 300 字/分钟 = 3 分钟
    const body = "中".repeat(900);
    expect(estimateReadingMinutes(body)).toBe(3);
  });

  test("test_english_words_count", () => {
    // 600 个英文单词 ÷ 200 词/分钟 = 3 分钟
    const words = Array.from({ length: 600 }, (_, i) => `word${i}`).join(" ");
    expect(estimateReadingMinutes(words)).toBe(3);
  });

  test("test_mixed_content_sums_both_rates", () => {
    // 300 汉字（1 分钟）+ 200 单词（1 分钟）= 2 分钟
    const body = "中".repeat(300) + " " + Array.from({ length: 200 }, (_, i) => `w${i}`).join(" ");
    expect(estimateReadingMinutes(body)).toBe(2);
  });

  test("test_minimum_is_one", () => {
    expect(estimateReadingMinutes("")).toBe(1);
    expect(estimateReadingMinutes("hi")).toBe(1);
  });

  test("test_rounds_up", () => {
    // 301 个汉字 = 1.003 分钟 → 向上取整为 2
    expect(estimateReadingMinutes("中".repeat(301))).toBe(2);
  });
});
