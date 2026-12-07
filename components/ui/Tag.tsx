import type { ReactNode } from "react";

/** 小标签：技能项、技术栈名等 */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-lg bg-surface border border-border px-2 py-0.5 text-xs text-foreground-secondary">
      {children}
    </span>
  );
}
