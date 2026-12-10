import { isExternalHref } from "@/lib/links";
import type { Download } from "@/content/types";

/**
 * 下载盒：教程的"配套资源"与资源的"下载"共用。
 * 判定规则：href 是 http(s) 就按外链（新标签打开），不管 frontmatter 有没有写 external——
 * 防止内容作者忘写 external 时链接在当前页跳走。
 */
export function DownloadBox({ title, items }: { title: string; items: Download[] }) {
  return (
    <aside className="mt-8 rounded-lg border border-border bg-surface p-5">
      <h2 className="font-mono text-xs uppercase tracking-widest text-foreground-muted">{title}</h2>
      <ul className="mt-3 space-y-2">
        {items.map((item) => {
          const external = isExternalHref(item.href) || item.external === true;
          return (
            <li key={item.href}>
              <a
                href={item.href}
                {...(external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : { download: true })}
                className="focus-ring flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm hover:border-accent"
              >
                <span>{item.label}</span>
                <span className="font-mono text-xs text-foreground-muted">
                  {external ? "前往 ↗" : `下载${item.size ? ` · ${item.size}` : ""}`}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
