"use client";

import { useEffect, useRef, useState } from "react";
import type { NavLink } from "@/content/types";

/**
 * 移动端菜单：汉堡按钮 + 展开式导航。
 * 无障碍要点：aria-expanded 标识状态；Esc 关闭并把焦点还给按钮（键盘用户不会被丢在半空）。
 */
export function MobileMenu({
  links,
  resumeHref,
  resumeLabel,
}: {
  links: NavLink[];
  resumeHref: string;
  resumeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // 菜单关闭时移除 Esc 监听，避免全局监听泄漏
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((v) => !v)}
        className="focus-ring rounded-lg border border-border px-3 py-1.5 text-sm"
      >
        菜单
      </button>
      {open ? (
        <nav
          id="mobile-nav"
          aria-label="移动导航"
          tabIndex={-1}
          className="absolute left-0 right-0 top-full border-b border-border bg-surface px-6 py-4"
        >
          <ul className="flex flex-col gap-3">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href.startsWith("#") ? `/${link.href}` : link.href}
                  onClick={() => setOpen(false)}
                  className="focus-ring block rounded-lg py-1 text-sm"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={resumeHref}
                onClick={() => setOpen(false)}
                className="focus-ring block rounded-lg py-1 text-sm text-accent"
              >
                {resumeLabel}
              </a>
            </li>
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
