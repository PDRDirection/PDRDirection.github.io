import Link from "next/link";

/** 面包屑：前两级可点（首页 / 攻略列表），当前页是纯文本 */
export function Breadcrumb({
  items,
}: {
  items: Array<{ label: string; href?: string }>;
}) {
  return (
    <nav aria-label="面包屑" className="font-mono text-xs text-foreground-muted">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-2">
            {item.href ? (
              <Link href={item.href} className="focus-ring rounded-lg hover:text-accent">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-foreground-secondary">
                {item.label}
              </span>
            )}
            {index < items.length - 1 ? <span aria-hidden>/</span> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
