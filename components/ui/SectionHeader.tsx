import type { ReactNode } from "react";

/** 板块标题：等宽大写小标签 + h2 + 可选的操作链接（如"查看全部"） */
export function SectionHeader({
  label,
  title,
  titleId,
  action,
}: {
  label: string;
  title: string;
  /** h2 的锚点 id，供导航 #hash 跳转 */
  titleId: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-accent">{label}</p>
        <h2 id={titleId} className="mt-2 text-2xl md:text-[28px] font-heading font-extrabold">
          {title}
        </h2>
      </div>
      {action ? (
        <a href={action.href} className="focus-ring text-sm text-accent hover:underline rounded-lg">
          {action.label}
        </a>
      ) : null}
    </div>
  );
}
