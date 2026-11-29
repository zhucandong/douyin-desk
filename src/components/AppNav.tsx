"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "总览看板" },
  { href: "/accounts", label: "账号管理" },
  { href: "/content", label: "内容表现" },
  { href: "/import", label: "导入中心" },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[rgba(247,250,252,0.86)] backdrop-blur-md">
      <div className="app-shell flex flex-wrap items-center justify-between gap-3 py-3">
        <Link href="/" className="display text-xl font-semibold text-[var(--ink)]">
          抖音工作台
          <span className="ml-2 text-sm font-medium text-[var(--accent)]">
            Douyin Desk
          </span>
        </Link>
        <nav className="flex flex-wrap gap-1">
          {LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-2 text-sm transition ${
                  active
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--ink-soft)] hover:bg-white/80 hover:text-[var(--ink)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
