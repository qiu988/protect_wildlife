import Link from 'next/link';
import DeleteButton from '@/components/DeleteButton';
import NewsStatusButton from '@/components/NewsStatusButton';
import { createServerSupabase } from '@/lib/supabase-server';
import type { NewsItem } from '@/lib/types';
import { formatDate } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function AdminNewsPage() {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('news')
    .select('*')
    .order('created_at', { ascending: false });

  const newsList = (data ?? []) as NewsItem[];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-stone-800">新闻管理</h1>
          <p className="mt-1 text-sm text-stone-500">
            共 {newsList.length} 条，其中已发布{' '}
            {newsList.filter((n) => n.status === 'published').length} 条
          </p>
        </div>
        <Link href="/admin/news/new" className="btn-primary">
          + 发布新闻
        </Link>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-stone-50 text-left text-xs text-stone-500">
              <tr>
                <th className="px-4 py-3 font-medium">标题</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">发布时间</th>
                <th className="px-4 py-3 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {newsList.map((item) => (
                <tr key={item.id} className="hover:bg-stone-50">
                  <td className="max-w-[320px] px-4 py-3">
                    <div className="truncate font-medium text-stone-800">{item.title}</div>
                    {item.summary && (
                      <div className="mt-0.5 truncate text-xs text-stone-400">{item.summary}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`badge ${
                        item.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      {item.status === 'published' ? '已发布' : '已下架'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-400">
                    {formatDate(item.published_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <NewsStatusButton id={item.id} status={item.status} />
                      <Link
                        href={`/admin/news/${item.id}/edit`}
                        className="text-xs text-forest-600 hover:underline"
                      >
                        编辑
                      </Link>
                      <DeleteButton table="news" id={item.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {newsList.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-stone-500">
            还没有新闻，点击右上角「发布新闻」开始撰写。
          </p>
        )}
      </div>
    </div>
  );
}
