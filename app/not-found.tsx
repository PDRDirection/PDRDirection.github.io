import Link from "next/link";

/** 404：页头页脚由根布局提供，这里只补正文 */
export default function NotFound() {
  return (
    <main id="main" className="py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-accent">404</p>
      <h1 className="mt-3 text-[2rem] md:text-5xl font-heading font-extrabold tracking-tight">
        页面不存在
      </h1>
      <p className="mt-4 text-base text-foreground-secondary">你要找的页面可能被移动或删除了。</p>
      <Link
        href="/"
        className="focus-ring mt-8 inline-flex rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background"
      >
        返回首页
      </Link>
    </main>
  );
}
