import type { GuideHeading } from "@/content/types";

/**
 * 目录：桌面端粘性侧栏（sticky），移动端折叠进 <details>——
 * 纯 CSS 控制显隐，不写一行 JS，窄屏宽屏同一份 DOM。
 */
export function TableOfContents({ headings }: { headings: GuideHeading[] }) {
  if (headings.length === 0) return null;
  return (
    <details className="lg:hidden" open>
      <summary className="focus-ring cursor-pointer rounded-lg font-mono text-xs uppercase tracking-widest text-foreground-muted">
        目录
      </summary>
      <TocList headings={headings} />
    </details>
  );
}

function TocList({ headings }: { headings: GuideHeading[] }) {
  return (
    <ol className="mt-3 space-y-1.5 border-l border-border">
      {headings.map((heading) => (
        <li key={heading.id} className={heading.depth === 3 ? "pl-6" : "pl-3"}>
          <a
            href={`#${heading.id}`}
            className="focus-ring block rounded-lg text-sm text-foreground-secondary hover:text-accent"
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );
}
