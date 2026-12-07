import { describe, expect, test } from "vitest";
// @vitest-environment node
import {
  resolveTheme,
  readThemePreference,
  saveThemePreference,
  THEME_STORAGE_KEY,
  themeInitScript,
} from "./theme";

describe("resolveTheme", () => {
  test("test_resolveTheme_follows_system_only_for_system", () => {
    // preference 为 null/system 时才跟随系统；显式选择永远优先
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });
});

describe("readThemePreference", () => {
  test("test_readThemePreference_falls_back_to_system", () => {
    // 没有存储、非法值、storage 不可用（null）都回落 system
    expect(readThemePreference(null)).toBe("system");
    const empty: Pick<Storage, "getItem"> = { getItem: () => null };
    expect(readThemePreference(empty)).toBe("system");
    const garbage: Pick<Storage, "getItem"> = { getItem: () => "banana" };
    expect(readThemePreference(garbage)).toBe("system");
    const dark: Pick<Storage, "getItem"> = { getItem: () => "dark" };
    expect(readThemePreference(dark)).toBe("dark");
    expect(THEME_STORAGE_KEY).toBe("theme");
  });

  test("saveThemePreference_tolerates_missing_storage", () => {
    // 隐私模式/禁用 cookie 时 storage 可能是 null，不能抛错
    expect(() => saveThemePreference(null, "dark")).not.toThrow();
    const written: string[] = [];
    const storage: Pick<Storage, "setItem"> = { setItem: (_k, v) => written.push(v) };
    saveThemePreference(storage, "light");
    expect(written).toEqual(["light"]);
  });
});
// themeInitScript 的 DOM 用例已拆到 test_theme_script.test.ts（node 文件里切不了 jsdom 环境）
