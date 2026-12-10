import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '野生动物保护科普平台',
  description: '野生动物图鉴、保护资讯，以及违规举报与救助求助通道',
};

// 根布局只负责 html/body，导航与页脚放在 (main) 路由组里，落地页可独立呈现
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-stone-50 text-stone-800 antialiased">{children}</body>
    </html>
  );
}
