import Link from "next/link";
import type { GuideMeta } from "@/content/types";

/** 上一篇/下一篇：prev 是更新的一篇，next 是更旧的一篇（与列表排序一致） */
export function PrevNext({
  prev,
  next,
}: {
  prev: GuideMeta | null;
  next: GuideMeta | null;
}) {
  return (
    <nav aria-label="相邻攻略" className="mt-12 grid gap-4 sm:grid-cols-2">
      {prev ? (
        <Link
          href={`/guides/${prev.slug}`}
          className="focus-ring group rounded-lg border border-border p-4 hover:border-accent"
        >
          <span className="font-mono text-xs text-foreground-muted">← 上一篇（更新）</span>
          <span className="mt-1 block font-medium group-hover:text-accent">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={`/guides/${next.slug}`}
          className="focus-ring group rounded-lg border border-border p-4 text-right hover:border-accent"
        >
          <span className="font-mono text-xs text-foreground-muted">下一篇（更旧）→</span>
          <span className="mt-1 block font-medium group-hover:text-accent">{next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}
