import Link from 'next/link';
import { redirect } from 'next/navigation';
import LogoutButton from '@/components/LogoutButton';
import { getCurrentUser, isAdmin } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';

const MENU = [
  { href: '/admin', label: '数据概览', icon: '概' },
  { href: '/admin/animals', label: '动物管理', icon: '兽' },
  { href: '/admin/news', label: '新闻管理', icon: '闻' },
  { href: '/admin/reports', label: '上报管理', icon: '报' },
];

// 后台布局：统一做登录 + 管理员双重校验
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const admin = await isAdmin();

  if (!admin) {
    return (
      <div className="container-page max-w-md py-20 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-stone-100 text-2xl font-bold text-stone-400">锁</div>
        <h1 className="mt-4 text-lg font-semibold text-stone-800">当前账号没有管理权限</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          登录邮箱：{user.email}
          <br />
          如需开通，请在 Supabase 的 public.admins 表中为你的用户 ID 添加一条记录。
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/home" className="btn-ghost">
            返回首页
          </Link>
          <Link href="/login" className="btn-primary">
            换个账号登录
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page flex flex-col gap-6 py-6 lg:flex-row">
      {/* 侧边栏 */}
      <aside className="lg:w-56 lg:shrink-0">
        <div className="card p-3">
          <div className="px-3 py-2 text-xs text-stone-400">管理后台</div>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {MENU.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-stone-700 transition hover:bg-stone-100"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-stone-100 text-[11px] font-bold text-stone-500">
                  {item.icon}
                </span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-2 border-t border-stone-200 pt-2">
            <div className="truncate px-3 py-2 text-xs text-stone-400">{user.email}</div>
            <Link
              href="/home"
              className="block rounded-lg px-3 py-2 text-sm text-stone-600 transition hover:bg-stone-100"
            >
              查看前台
            </Link>
            <LogoutButton />
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
