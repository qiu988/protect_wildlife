import AnimalCard from '@/components/AnimalCard';
import AnimalFilter from '@/components/AnimalFilter';
import { createServerSupabase } from '@/lib/supabase-server';
import type { Animal } from '@/lib/types';

export const dynamic = 'force-dynamic';

type SearchParams = {
  category?: string;
  level?: string;
  q?: string;
};

export default async function AnimalsPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createServerSupabase();

  // 按 URL 上的筛选条件构造查询
  let query = supabase.from('animals').select('*').order('created_at', { ascending: false });
  if (searchParams.category) query = query.eq('category', searchParams.category);
  if (searchParams.level) query = query.eq('protection_level', searchParams.level);
  if (searchParams.q) query = query.ilike('name', `%${searchParams.q}%`);

  const { data, error } = await query;
  const animals = (data ?? []) as Animal[];

  return (
    <div className="container-page space-y-6 py-8">
      <header>
        <h1 className="text-2xl font-bold text-stone-800">动物科普图鉴</h1>
        <p className="mt-2 text-sm text-stone-600">
          收录常见与重点保护野生动物资料，可按类别、保护等级筛选，点击卡片查看详情。
        </p>
      </header>

      <AnimalFilter />

      <div className="flex items-center justify-between text-sm text-stone-500">
        <span>
          共 <strong className="text-stone-800">{animals.length}</strong> 条结果
          {searchParams.q && `（关键词：${searchParams.q}）`}
        </span>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          数据加载失败：{error.message}
        </div>
      )}

      {animals.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {animals.map((animal) => (
            <AnimalCard key={animal.id} animal={animal} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
          没有找到符合条件的动物，试试调整筛选条件。
        </div>
      )}
    </div>
  );
}
