import { describe, expect, test, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeToggle } from "./ThemeToggle";
import { THEME_STORAGE_KEY } from "@/lib/theme";

// jsdom 没有实现 matchMedia，mock 成可控的 prefersDark
function mockMatchMedia(prefersDark: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: prefersDark && query.includes("dark"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  );
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("dark");
  mockMatchMedia(false);
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.classList.remove("dark");
});

describe("ThemeToggle", () => {
  test("test_toggle_renders_three_options_with_aria_pressed", () => {
    // 初始未设偏好 → system 为当前项
    const { unmount } = render(<ThemeToggle />);
    for (const label of ["浅色", "深色", "跟随系统"]) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "跟随系统" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "浅色" })).toHaveAttribute("aria-pressed", "false");
    unmount();

    // localStorage 是 dark 时重新挂载 → 深色为当前项
    // （rerender 不会重跑挂载 effect，必须 unmount 后重新 render）
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    render(<ThemeToggle />);
    expect(screen.getByRole("button", { name: "深色" })).toHaveAttribute("aria-pressed", "true");
  });

  test("test_toggle_click_updates_html_class_and_storage", () => {
    render(<ThemeToggle />);
    // 点深色 → html 加 dark 类 + localStorage 写入 dark
    fireEvent.click(screen.getByRole("button", { name: "深色" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    // 点浅色 → dark 类移除
    fireEvent.click(screen.getByRole("button", { name: "浅色" }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    // 点跟随系统（系统浅色）→ 回落浅色，preference 存 system
    fireEvent.click(screen.getByRole("button", { name: "跟随系统" }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("system");
  });

  test("toggle_click_dark_with_system_dark_pref_follows_system", () => {
    // 系统偏好深色时点"跟随系统" → dark 类
    mockMatchMedia(true);
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("button", { name: "跟随系统" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
