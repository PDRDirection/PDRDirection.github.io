import Link from "next/link";
import type { GuideMeta } from "@/content/types";

/** 相关攻略：正文之外的延伸阅读入口 */
export function RelatedGuides({ guides }: { guides: GuideMeta[] }) {
  if (guides.length === 0) return null;
  return (
    <aside className="mt-8 rounded-lg border border-border bg-surface p-5">
      <h2 className="font-mono text-xs uppercase tracking-widest text-foreground-muted">
        配套教程 / 相关攻略
      </h2>
      <ul className="mt-3 space-y-2">
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link
              href={`/guides/${guide.slug}`}
              className="focus-ring block rounded-lg text-sm hover:text-accent"
            >
              {guide.title}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
