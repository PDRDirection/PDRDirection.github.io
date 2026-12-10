import { formatDateZh } from "@/lib/format-date";
import type { GuideMeta } from "@/content/types";

/** 元信息行：日期、更新时间、阅读时长、标签、协议——一行的空间装下全部 */
export function GuideMetaLine({ guide }: { guide: GuideMeta }) {
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-foreground-muted">
      <span>{formatDateZh(guide.date)}</span>
      {guide.updated ? <span>更新于 {formatDateZh(guide.updated)}</span> : null}
      {guide.type === "tutorial" ? <span>{guide.readingMinutes} 分钟</span> : null}
      {guide.license ? <span>{guide.license}</span> : null}
      {guide.tags.map((tag) => (
        <span key={tag} className="rounded bg-surface border border-border px-1.5 py-0.5">
          {tag}
        </span>
      ))}
    </p>
  );
}
