import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase-server';
import { formatDateTime, reportStatusInfo, reportTypeLabel, REPORT_STATUSES } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function AdminHomePage() {
  const supabase = createServerSupabase();

  const [animalCount, newsCount, pendingCount, recentReports] = await Promise.all([
    supabase.from('animals').select('id', { count: 'exact', head: true }),
    supabase.from('news').select('id', { count: 'exact', head: true }),
    supabase.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase
      .from('reports')
      .select('id, type, location, status, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const stats = [
    { label: '动物资料', value: animalCount.count ?? 0, href: '/admin/animals' },
    { label: '新闻公告', value: newsCount.count ?? 0, href: '/admin/news' },
    { label: '待核实上报', value: pendingCount.count ?? 0, href: '/admin/reports' },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-bold text-stone-800">数据概览</h1>
        <p className="mt-1 text-sm text-stone-500">管理动物资料、发布新闻、处理公众上报。</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map((item) => (
          <Link key={item.label} href={item.href} className="card p-5 transition hover:shadow-md">
            <div className="text-2xl font-bold text-forest-700">{item.value}</div>
            <div className="mt-1 text-xs text-stone-500">{item.label}</div>
          </Link>
        ))}
      </div>

      <section className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-stone-800">最新上报</h2>
          <Link href="/admin/reports" className="text-xs text-forest-600 hover:underline">
            查看全部 →
          </Link>
        </div>

        {recentReports.data && recentReports.data.length > 0 ? (
          <ul className="mt-3 divide-y divide-stone-100">
            {recentReports.data.map((item) => {
              const status = reportStatusInfo(item.status);
              return (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <span className="mr-2 rounded bg-stone-100 px-1.5 py-0.5 text-xs text-stone-600">
                      {reportTypeLabel(item.type)}
                    </span>
                    <span className="text-stone-800">{item.location}</span>
                    <span className="ml-2 text-xs text-stone-400">
                      {formatDateTime(item.created_at)}
                    </span>
                  </div>
                  <span className={`badge shrink-0 ${status.badge}`}>{status.label}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-stone-500">暂无上报记录。</p>
        )}
      </section>

      <section className="card p-5">
        <h2 className="text-sm font-semibold text-stone-800">处理状态说明</h2>
        <ul className="mt-3 flex flex-wrap gap-2 text-xs text-stone-600">
          {REPORT_STATUSES.map((s) => (
            <li key={s.value} className={`badge ${s.badge}`}>
              {s.label}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-relaxed text-stone-500">
          核实流程建议：收到上报 → 标记「核实中」并联系属地部门 → 处置完成标记「已处理」。
          联系方式为空的是匿名上报，无法回访。
        </p>
      </section>
    </div>
  );
}
