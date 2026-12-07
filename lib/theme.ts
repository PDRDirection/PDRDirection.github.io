/** 主题偏好三态：显式选浅/深，或跟随系统 */
export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

/** localStorage 的键名 */
export const THEME_STORAGE_KEY = "theme";

/** 偏好 → 实际主题：只有 system 才看系统偏好 */
export function resolveTheme(
  preference: ThemePreference | null,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === "dark") return "dark";
  if (preference === "light") return "light";
  // null（未设置）或 system：跟随系统
  return systemPrefersDark ? "dark" : "light";
}

/** 读取偏好；非法值与缺失存储一律回落 system（不抛错） */
export function readThemePreference(
  storage: Pick<Storage, "getItem"> | null,
): ThemePreference {
  try {
    const raw = storage?.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
    return "system";
  } catch {
    return "system";
  }
}

/** 保存偏好；storage 不可用（隐私模式）时静默失败 */
export function saveThemePreference(
  storage: Pick<Storage, "setItem"> | null,
  preference: ThemePreference,
): void {
  try {
    storage?.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // 忽略：主题只是体验增强，写不进去也不影响使用
  }
}

/** 应用实际主题：切 <html> 的 dark 类 */
export function applyTheme(theme: ResolvedTheme): void {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
}

/**
 * 防闪烁初始化脚本：放在 <body> 第一个元素，首屏渲染前执行。
 * 之所以是字符串而不是 React 组件——它必须在 React 水合之前跑完，
 * 否则深色用户会先看到一帧白屏（FOUC）。
 * matchMedia 在极端环境可能未实现，必须 try/catch 容错。
 */
export const themeInitScript: string = `(function(){
  try {
    var pref = localStorage.getItem("theme");
    var dark = pref === "dark" || ((pref === null || pref === "system") && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    if (dark) document.documentElement.classList.add("dark");
  } catch (e) {}
})();`;
