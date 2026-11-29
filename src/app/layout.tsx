import type { Metadata } from "next";
import { Noto_Sans_SC, Syne } from "next/font/google";
import { AppNav } from "@/components/AppNav";
import "./globals.css";

const display = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

const body = Noto_Sans_SC({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "抖音工作台 · 账号与数据看板",
  description:
    "自用抖音账号管理与数据看板：导入后自动汇总浏览量、意向客户与来源分布。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${display.variable} ${body.variable} antialiased`}>
        <AppNav />
        <main className="pb-16 pt-6 md:pt-8">{children}</main>
        <footer className="border-t border-[var(--line)] py-6 text-center text-xs text-[var(--ink-soft)]">
          半自动工作台 · 手动导入 / 官方 API（后续）· 不做非官方抓取与无人值守私信
        </footer>
      </body>
    </html>
  );
}
