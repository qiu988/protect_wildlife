import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createServerSupabase } from '@/lib/supabase-server';
import type { NewsItem } from '@/lib/types';
import { formatDateTime } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function NewsDetailPage({ params }: { params: { id: string } }) {
  const supabase = createServerSupabase();
  const { data } = await supabase.from('news').select('*').eq('id', params.id).maybeSingle();

  // 已下架的新闻对普通访客不可见（RLS 已过滤，这里再兜底）
  if (!data) notFound();
  const news = data as NewsItem;

  return (
    <article className="container-page max-w-3xl py-8">
      <nav className="text-xs text-stone-500">
        <Link href="/home" className="hover:text-forest-600">
          首页
        </Link>
        <span className="mx-2">/</span>
        <Link href="/news" className="hover:text-forest-600">
          新闻公告
        </Link>
      </nav>

      <h1 className="mt-4 text-2xl font-bold leading-snug text-stone-800 sm:text-3xl">
        {news.title}
      </h1>
      <div className="mt-2 text-xs text-stone-400">发布时间：{formatDateTime(news.published_at)}</div>

      {news.cover_url && (
        <div className="mt-5 overflow-hidden rounded-xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={news.cover_url} alt={news.title} className="w-full object-cover" />
        </div>
      )}

      {news.summary && (
        <p className="mt-5 rounded-lg bg-stone-100 px-4 py-3 text-sm leading-relaxed text-stone-600">
          {news.summary}
        </p>
      )}

      {/* 正文以纯文本存储，whitespace-pre-wrap 保留换行分段 */}
      <div className="mt-6 whitespace-pre-wrap text-[15px] leading-8 text-stone-700">
        {news.content}
      </div>

      <div className="mt-10 flex gap-3 border-t border-stone-200 pt-6">
        <Link href="/news" className="btn-ghost">
          ← 返回列表
        </Link>
        <Link href="/report" className="btn-primary">
          我要上报
        </Link>
      </div>
    </article>
  );
}
