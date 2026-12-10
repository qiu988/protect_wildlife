import Link from 'next/link';
import DeleteButton from '@/components/DeleteButton';
import { createServerSupabase } from '@/lib/supabase-server';
import type { Animal } from '@/lib/types';
import { PROTECTION_BADGE, formatDate } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function AdminAnimalsPage() {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('animals')
    .select('id, name, category, protection_level, endangered_level, image_url, updated_at')
    .order('created_at', { ascending: false });

  const animals = (data ?? []) as Animal[];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-stone-800">动物管理</h1>
          <p className="mt-1 text-sm text-stone-500">共 {animals.length} 条资料</p>
        </div>
        <Link href="/admin/animals/new" className="btn-primary">
          + 新增动物
        </Link>
      </div>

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
            还没有动物资料，点击右上角「新增动物」开始录入。
          </p>
        )}
      </div>
    </div>
  );
}
