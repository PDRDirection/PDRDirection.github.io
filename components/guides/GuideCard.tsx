import { Badge } from "@/components/ui/Badge";
import { formatDateZh } from "@/lib/format-date";
import type { GuideMeta } from "@/content/types";

/**
 * 攻略卡片：列表页与首页共用。
 * 教程显示阅读时长、资源显示下载体积——同一张卡在不同类型下只换元信息行。
 */
export function GuideCard({ guide }: { guide: GuideMeta }) {
  return (
    <article className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge type={guide.type} />
        <span className="text-xs text-foreground-muted">{guide.categoryName}</span>
      </div>
      <h3 className="text-lg font-heading font-bold">
        <a href={`/guides/${guide.slug}`} className="focus-ring rounded-lg hover:text-accent">
          {guide.title}
        </a>
      </h3>
      <p className="flex-1 text-sm leading-relaxed text-foreground-secondary">{guide.summary}</p>
      <p className="font-mono text-xs text-foreground-muted">
        {formatDateZh(guide.date)}
        {guide.type === "tutorial" ? (
          <span> · {guide.readingMinutes} 分钟</span>
        ) : guide.downloadSize ? (
          <span> · {guide.downloadSize}</span>
        ) : null}
      </p>
      {guide.cover ? (
        // 静态导出不优化图片，显式宽高避免布局偏移（CLS）
        // eslint-disable-next-line @next/next/no-img-element
        <img src={guide.cover} alt={guide.title} width={800} height={420} className="rounded-lg" />
      ) : null}
    </article>
  );
}
