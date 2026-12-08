import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import site from "@/content/site";
import profile from "@/content/profile";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

// 标题字体 Archivo + 正文字体 Inter：next/font 构建期自托管，不阻塞首屏
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s · ${site.title}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning className="h-full antialiased">
      <body className={`${inter.variable} ${archivo.variable} flex min-h-full flex-col`}>
        {/* 防闪烁脚本必须是 body 第一个元素：首屏渲染前把 dark 类挂到 html 上 */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* 键盘用户跳过页头直达正文；获得焦点时才移回视口（样式见 globals.css） */}
        <a href="#main" className="skip-link">
          跳到正文
        </a>
        <Header site={site} profile={profile} />
        <div className="flex-1">{children}</div>
        <Footer siteName={profile.name} />
      </body>
    </html>
  );
}
