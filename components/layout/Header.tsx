import type { SiteConfig, Profile } from "@/content/types";
import Link from "next/link";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";
import { Container } from "@/components/ui/Container";

/**
 * 吸顶页头：站点名 + 主导航 + 简历按钮 + 主题切换。
 * # 开头的导航渲染为 /#xxx——从任何页面点击都能回到首页对应板块。
 */
export function Header({ site, profile }: { site: SiteConfig; profile: Profile }) {
  return (
    <header id="top" className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
      <Container className="flex items-center justify-between gap-4 py-3">
        <Link href="/" className="focus-ring rounded-lg font-heading font-extrabold">
          {profile.name}
        </Link>

        <nav aria-label="主导航" className="hidden md:block">
          <ul className="flex items-center gap-6">
            {site.nav.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href.startsWith("#") ? `/${link.href}` : link.href}
                  className="focus-ring rounded-lg text-sm text-foreground-secondary hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={profile.resumeUrl}
            className="focus-ring hidden md:inline-flex rounded-lg bg-accent px-3 py-1.5 text-sm text-background"
          >
            下载简历
          </a>
          <ThemeToggle />
          <MobileMenu
            links={site.nav}
            resumeHref={profile.resumeUrl}
            resumeLabel="下载简历"
          />
        </div>
      </Container>
    </header>
  );
}
