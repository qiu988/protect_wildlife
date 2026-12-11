'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const NAV_LINKS = [
  { href: '/home', label: '首页' },
  { href: '/animals', label: '动物图鉴' },
  { href: '/news', label: '新闻公告' },
  { href: '/report', label: '我要上报' },
  { href: '/assistant', label: '科普助手' },
  { href: '/', label: '平台介绍' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <nav className="container-page flex h-16 items-center justify-between">
        <Link href="/home" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-forest-600 text-base font-bold text-white">
            野
          </span>
          <span className="text-base font-semibold text-stone-800">
            野生动物保护科普平台
          </span>
        </Link>

        {/* 桌面端导航 */}
        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2 text-sm transition ${
                isActive(link.href)
                  ? 'bg-forest-50 font-medium text-forest-700'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/admin" className="btn-primary ml-2 !py-2">
            管理后台
          </Link>
        </div>

        {/* 移动端汉堡按钮 */}
        <button
          type="button"
          aria-label="展开菜单"
          onClick={() => setOpen((v) => !v)}
          className="grid h-10 w-10 place-items-center rounded-lg border border-stone-300 md:hidden"
        >
          <span className="text-lg">{open ? '✕' : '☰'}</span>
        </button>
      </nav>

      {/* 移动端下拉菜单 */}
      {open && (
        <div className="border-t border-stone-200 bg-white md:hidden">
          <div className="container-page flex flex-col py-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-3 text-sm ${
                  isActive(link.href)
                    ? 'bg-forest-50 font-medium text-forest-700'
                    : 'text-stone-600'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="mt-1 rounded-lg bg-forest-600 px-3 py-3 text-center text-sm font-medium text-white"
            >
              管理后台
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
