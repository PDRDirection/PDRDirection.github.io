import Link from "next/link";
import type { Hobby } from "@/content/types";

/**
 * 爱好卡片：emoji/名称/描述；有 guideTag 时提供"相关攻略"入口。
 * 标签必须 encodeURIComponent——中文直接拼进 query 会变成非法 URL。
 */
export function HobbyCard({ hobby }: { hobby: Hobby }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 text-center">
      {hobby.emoji ? (
        <p aria-hidden className="text-4xl">
          {hobby.emoji}
        </p>
      ) : null}
      <h2 className="text-lg font-heading font-bold">{hobby.name}</h2>
      <p className="flex-1 text-sm leading-relaxed text-foreground-secondary">{hobby.description}</p>
      {hobby.guideTag ? (
        <Link
          href={`/guides?tag=${encodeURIComponent(hobby.guideTag)}`}
          className="focus-ring mt-2 rounded-lg text-sm text-accent hover:underline"
        >
          相关攻略 →
        </Link>
      ) : null}
    </div>
  );
}
