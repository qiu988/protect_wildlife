import Link from 'next/link';
import ReportStatusSelect from '@/components/ReportStatusSelect';
import { createServerSupabase } from '@/lib/supabase-server';
import type { Report } from '@/lib/types';
import {
  formatDateTime,
  REPORT_STATUSES,
  reportStatusInfo,
  reportTypeLabel,
} from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const supabase = createServerSupabase();

  let query = supabase.from('reports').select('*').order('created_at', { ascending: false });
  if (searchParams.status) query = query.eq('status', searchParams.status);

  const { data } = await query;
  const reports = (data ?? []) as Report[];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-stone-800">上报管理</h1>
        <p className="mt-1 text-sm text-stone-500">
          共 {reports.length} 条记录，可直接在下拉框中修改处理状态。
        </p>
      </div>

      {/* 状态筛选 */}
      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin/reports"
          className={`badge border ${
            !searchParams.status
              ? 'border-forest-600 bg-forest-600 text-white'
              : 'border-stone-300 bg-white text-stone-600'
          }`}
        >
          全部
        </Link>
        {REPORT_STATUSES.map((s) => (
          <Link
            key={s.value}
            href={`/admin/reports?status=${s.value}`}
            className={`badge border ${
              searchParams.status === s.value
                ? 'border-forest-600 bg-forest-600 text-white'
                : 'border-stone-300 bg-white text-stone-600'
            }`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      {reports.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
          暂无上报记录。
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => {
            const status = reportStatusInfo(report.status);
            return (
              <article key={report.id} className="card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`badge ${
                        report.type === 'violation'
                          ? 'bg-red-50 text-red-700 ring-1 ring-red-200'
                          : 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                      }`}
                    >
                      {reportTypeLabel(report.type)}
                    </span>
                    <span className={`badge ${status.badge}`}>{status.label}</span>
                    <span className="text-xs text-stone-400">
                      {formatDateTime(report.created_at)}
                    </span>
                  </div>

                  {/* 状态修改 */}
                  <ReportStatusSelect id={report.id} status={report.status} />
                </div>

                <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_auto]">
                  <div className="space-y-1.5 text-sm">
                    <p className="text-stone-800">
                      <span className="text-stone-500">地点：</span>
                      {report.location}
                    </p>
                    <p className="text-stone-800">
                      <span className="text-stone-500">发生时间：</span>
                      {formatDateTime(report.occurred_at)}
                    </p>
                    <p className="text-stone-800">
                      <span className="text-stone-500">联系方式：</span>
                      {report.contact ? report.contact : <span className="text-stone-400">未填写（匿名上报）</span>}
                    </p>
                    <p className="whitespace-pre-wrap pt-1 leading-relaxed text-stone-600">
                      {report.description}
                    </p>
                  </div>

                  {report.image_url && (
                    <a
                      href={report.image_url}
                      target="_blank"
                      rel="noreferrer"
                      className="block h-24 w-32 shrink-0 overflow-hidden rounded-lg border border-stone-200"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={report.image_url}
                        alt="上报现场照片"
                        className="h-full w-full object-cover"
                      />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
