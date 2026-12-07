import type { ReactNode } from "react";

/** 站点统一容器：限制最大宽度并保证左右留白，所有分区的外壳 */
export function Container({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`max-w-[1120px] mx-auto px-6 md:px-8 ${className}`}>{children}</div>;
}
