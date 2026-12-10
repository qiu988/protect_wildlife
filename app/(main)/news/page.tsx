import NewsCard from '@/components/NewsCard';
import { createServerSupabase } from '@/lib/supabase-server';
import type { NewsItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function NewsListPage() {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('news')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  const newsList = (data ?? []) as NewsItem[];

  return (
    <div className="container-page space-y-6 py-8">
      <header>
        <h1 className="text-2xl font-bold text-stone-800">新闻公告</h1>
        <p className="mt-2 text-sm text-stone-600">
          野生动物保护相关政策、活动动态与救助指南。
        </p>
      </header>

      {newsList.length > 0 ? (
        <div className="flex flex-col gap-3">
          {newsList.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
          暂无新闻公告。
        </div>
      )}
    </div>
  );
}
