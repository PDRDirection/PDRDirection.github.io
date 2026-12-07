import Link from "next/link";
import type { ReactNode } from "react";
import { isExternalHref } from "@/lib/links";

/**
 * 统一按钮：站内路径走 next/link（客户端预取），
 * 外链或显式 external 用 <a target="_blank">——新标签打开外站不打断当前浏览。
 */
export function Button({
  variant = "primary",
  href,
  external,
  children,
  className = "",
}: {
  variant?: "primary" | "secondary";
  href: string;
  external?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const base =
    "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium focus-ring transition-colors";
  const styles =
    variant === "primary"
      ? "bg-accent text-background hover:opacity-90"
      : "border border-border text-foreground hover:bg-surface";

  const classes = `${base} ${styles} ${className}`;
  if (isExternalHref(href) || external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
