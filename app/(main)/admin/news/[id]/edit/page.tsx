import Link from 'next/link';
import { notFound } from 'next/navigation';
import NewsForm from '@/components/NewsForm';
import { createServerSupabase } from '@/lib/supabase-server';
import type { NewsItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function EditNewsPage({ params }: { params: { id: string } }) {
  const supabase = createServerSupabase();
  const { data } = await supabase.from('news').select('*').eq('id', params.id).maybeSingle();

  if (!data) notFound();

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/news" className="text-xs text-stone-500 hover:text-forest-600">
          ← 返回新闻管理
        </Link>
        <h1 className="mt-2 text-xl font-bold text-stone-800">编辑新闻</h1>
        <p className="mt-1 text-sm text-stone-500">修改后点击「保存修改」同步到前台。</p>
      </div>

      <NewsForm news={data as NewsItem} />
    </div>
  );
}
