/** 页脚：构建期生成年份（静态导出无运行时），带返回顶部锚点 */
export function Footer({ siteName }: { siteName: string }) {
  return (
    <footer className="border-t border-border py-8">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between px-6 md:px-8">
        <p className="text-sm text-foreground-muted">© {new Date().getFullYear()} {siteName}</p>
        <a href="#top" className="focus-ring rounded-lg text-sm text-accent hover:underline">
          返回顶部 ↑
        </a>
      </div>
    </footer>
  );
}
