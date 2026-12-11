import Link from 'next/link';
import DeleteButton from '@/components/DeleteButton';
import Pagination from '@/components/Pagination';
import { createServerSupabase } from '@/lib/supabase-server';
import type { Animal } from '@/lib/types';
import { ANIMAL_CATEGORIES, PROTECTION_BADGE, formatDate } from '@/lib/constants';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 10;

type SearchParams = Record<string, string | string[] | undefined>;

function pick(params: SearchParams, key: string) {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

export default async function AdminAnimalsPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createServerSupabase();

  const keyword = pick(searchParams, 'q').trim();
  const category = pick(searchParams, 'category');
  const page = Math.max(1, Number(pick(searchParams, 'page')) || 1);

  // 名称模糊搜索 + 类别筛选，分页在数据库侧完成，只取当前页
  let query = supabase
    .from('animals')
    .select('id, name, category, protection_level, endangered_level, image_url, updated_at', {
      count: 'exact',
    })
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (keyword) query = query.ilike('name', `%${keyword}%`);
  if (category) query = query.eq('category', category);

  const { data, count } = await query;
  const animals = (data ?? []) as Animal[];
  const total = count ?? 0;
  const filtered = Boolean(keyword || category);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-stone-800">动物管理</h1>
          <p className="mt-1 text-sm text-stone-500">
            共 {total} 条资料
            {filtered && <span className="text-stone-400">（已筛选）</span>}
          </p>
        </div>
        <Link href="/admin/animals/new" className="btn-primary">
          + 新增动物
        </Link>
      </div>

      {/* 搜索与筛选：GET 表单，刷新后条件还在地址栏里，方便分享和回退 */}
      <form action="/admin/animals" className="card flex flex-wrap items-center gap-2 p-3">
        <input
          name="q"
          defaultValue={keyword}
          placeholder="按名称搜索，如：雪豹"
          className="input h-9 min-w-[180px] flex-1 !py-1.5 text-sm"
        />
        <select name="category" defaultValue={category} className="input h-9 w-auto !py-1.5 text-sm">
          <option value="">全部类别</option>
          {ANIMAL_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-primary h-9 !py-1.5 text-sm">
          搜索
        </button>
        {filtered && (
          <Link
            href="/admin/animals"
            className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs text-stone-600 transition hover:border-stone-300"
          >
            重置
          </Link>
        )}
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-stone-50 text-left text-xs text-stone-500">
              <tr>
                <th className="px-4 py-3 font-medium">配图</th>
                <th className="px-4 py-3 font-medium">名称</th>
                <th className="px-4 py-3 font-medium">类别</th>
                <th className="px-4 py-3 font-medium">保护等级</th>
                <th className="px-4 py-3 font-medium">濒危等级</th>
                <th className="px-4 py-3 font-medium">更新时间</th>
                <th className="px-4 py-3 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {animals.map((animal) => (
                <tr key={animal.id} className="hover:bg-stone-50">
                  <td className="px-4 py-2">
                    <div className="h-10 w-14 overflow-hidden rounded bg-stone-100">
                      {animal.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={animal.image_url}
                          alt={animal.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-xs text-stone-400">
                          无图
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-2 font-medium text-stone-800">{animal.name}</td>
                  <td className="px-4 py-2 text-stone-600">{animal.category}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`badge ${PROTECTION_BADGE[animal.protection_level] ?? PROTECTION_BADGE['未列入']}`}
                    >
                      {animal.protection_level}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-stone-600">{animal.endangered_level}</td>
                  <td className="px-4 py-2 text-xs text-stone-400">{formatDate(animal.updated_at)}</td>
                  <td className="px-4 py-2">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        href={`/admin/animals/${animal.id}/edit`}
                        className="text-xs text-forest-600 hover:underline"
                      >
                        编辑
                      </Link>
                      <DeleteButton table="animals" id={animal.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {animals.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-stone-500">
            {filtered ? '没有匹配的物种，换个关键词试试。' : '还没有动物资料，点击右上角「新增动物」开始录入。'}
          </p>
        )}

        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          basePath="/admin/animals"
          params={{ q: keyword, category }}
        />
      </div>
    </div>
  );
}
