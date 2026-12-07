import type { ReactNode } from "react";

/** 通用卡片外壳：统一圆角、边框与背景 */
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-border bg-surface p-6 ${className}`}>{children}</div>
  );
}
