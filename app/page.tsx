"use client";

import { useEffect, useRef } from "react";

const NAV_LINKS = [
  { label: "首页", href: "#home" },
  { label: "关于", href: "#about" },
  { label: "项目", href: "#projects" },
  { label: "联系", href: "#contact" },
] as const;

const UPCOMING_SECTIONS = [
  {
    index: "01",
    title: "关于我",
    description: "个人介绍、经历与正在学习的方向",
  },
  {
    index: "02",
    title: "项目展示",
    description: "做过的东西、正在折腾的想法",
  },
  {
    index: "03",
    title: "联系方式",
    description: "社交账号、邮箱与其它找到我的方式",
  },
] as const;

const FOCUS_STYLE =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export default function Home() {
  // Next 16（Cache Components）禁止在渲染期读取当前时间，
  // prerender 固定输出 2026，挂载后通过 ref 写入真实年份（避免 setState-in-effect 双渲染）。
  const yearRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (yearRef.current) {
      yearRef.current.textContent = String(new Date().getFullYear());
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased">
      <header className="sticky top-0 z-10 border-b-2 border-foreground bg-background">
        <nav
          aria-label="主导航"
          className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-6"
        >
          <a
            href="#home"
            className={`flex shrink-0 items-center gap-2.5 font-heading text-base font-bold tracking-tight uppercase ${FOCUS_STYLE}`}
          >
            <span aria-hidden="true" className="h-3.5 w-3.5 bg-blue-600" />
            My Homepage
          </a>
          <ul className="flex items-center text-sm sm:text-base">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className={`px-2 py-1 font-medium transition-colors duration-150 hover:bg-foreground hover:text-background sm:px-3 ${FOCUS_STYLE}`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="home" className="flex flex-1 flex-col">
        <section className="border-b-2 border-foreground bg-grid">
          <div className="mx-auto flex w-full max-w-5xl flex-col justify-center px-6 py-24 sm:py-32">
            <p>
              <span className="inline-flex items-center gap-2.5 border-2 border-blue-600 bg-card px-3 py-1.5 text-xs font-bold tracking-widest text-blue-600 uppercase dark:border-blue-400 dark:text-blue-400">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 animate-pulse bg-blue-600 motion-reduce:animate-none dark:bg-blue-400"
                />
                个人网页建设中
              </span>
            </p>

            <h1 className="mt-8 font-heading text-5xl font-extrabold leading-[1.08] tracking-tighter sm:text-7xl">
              你好，我是
              <span className="text-blue-600 dark:text-blue-400">
                「你的名字」
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              一句话介绍你自己：你做什么、热爱什么、想在这里分享什么。
              这个主页正在逐步搭建中，欢迎常来看看。
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#about"
                className={`inline-flex h-12 items-center gap-2 bg-blue-600 px-8 text-sm font-bold tracking-wide text-white transition-colors duration-150 hover:bg-blue-700 ${FOCUS_STYLE}`}
              >
                了解更多
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  className="h-4 w-4"
                >
                  <path strokeLinecap="square" d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
              <a
                href="#contact"
                className={`inline-flex h-12 items-center border-2 border-foreground px-8 text-sm font-bold tracking-wide transition-colors duration-150 hover:bg-foreground hover:text-background ${FOCUS_STYLE}`}
              >
                与我联系
              </a>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="upcoming-heading"
          className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="upcoming-heading"
              className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl"
            >
              即将上线
            </h2>
            <p
              aria-hidden="true"
              className="font-mono text-sm text-zinc-500 dark:text-zinc-400"
            >
              / UPCOMING
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {UPCOMING_SECTIONS.map((section) => (
              <div
                key={section.index}
                className="border-2 border-foreground bg-card p-6 shadow-[4px_4px_0_0_var(--foreground)] transition-all duration-150 hover:-translate-y-1 hover:shadow-[8px_8px_0_0_var(--foreground)]"
              >
                <p className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400">
                  {section.index}
                </p>
                <h3 className="mt-4 font-heading text-xl font-bold tracking-tight">
                  {section.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {section.description}
                </p>
                <p className="mt-5">
                  <span className="inline-block border border-zinc-400 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-600 dark:text-zinc-400">
                    筹备中
                  </span>
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-foreground">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-6 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono font-medium">
            © <span ref={yearRef}>2026</span> MY HOMEPAGE
          </p>
          <p className="font-mono text-zinc-500 dark:text-zinc-400">
            STATUS: BUILDING — 持续建设中
          </p>
        </div>
      </footer>
    </div>
  );
}
