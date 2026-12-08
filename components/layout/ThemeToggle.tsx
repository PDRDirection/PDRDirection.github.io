"use client";

import { useEffect, useState } from "react";
import {
  type ThemePreference,
  readThemePreference,
  saveThemePreference,
  resolveTheme,
  applyTheme,
} from "@/lib/theme";

/**
 * 三态主题切换：浅色 / 深色 / 跟随系统。
 * 客户端组件——主题是纯浏览器行为，不需要服务器参与。
 * system 态监听系统偏好变化（用户在系统层面切换深浅色时页面实时跟随）。
 */
const OPTIONS: Array<{ value: ThemePreference; label: string }> = [
  { value: "light", label: "浅色" },
  { value: "dark", label: "深色" },
  { value: "system", label: "跟随系统" },
];

export function ThemeToggle() {
  // 挂载后从 localStorage 恢复偏好（SSR 阶段统一渲染"未选中"，避免水合不一致）。
  // 不在 effect 里同步 setState（React 19 lint 禁止级联渲染）：改用 useState 的
  // lazy initializer + 客户端组件仅在浏览器执行，SSR 时统一走 null 分支。
  const [preference, setPreference] = useState<ThemePreference | null>(() =>
    typeof window === "undefined" ? null : readThemePreference(window.localStorage),
  );

  // 偏好变化 → 解析实际主题并应用 + 持久化
  useEffect(() => {
    if (preference === null) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    applyTheme(resolveTheme(preference, media.matches));
    saveThemePreference(window.localStorage, preference);
  }, [preference]);

  // system 态下监听系统偏好变化
  useEffect(() => {
    if (preference !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme(resolveTheme("system", media.matches));
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [preference]);

  return (
    <div
      role="group"
      aria-label="主题切换"
      className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface p-1"
    >
      {OPTIONS.map(({ value, label }) => {
        // preference 为 null（SSR/首帧）时全部不选中，水合后再亮起当前项
        const isCurrent = preference === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isCurrent}
            onClick={() => setPreference(value)}
            className={`focus-ring rounded-md px-2 py-1 text-xs transition-colors ${
              isCurrent
                ? "bg-accent text-background"
                : "text-foreground-secondary hover:text-foreground"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
