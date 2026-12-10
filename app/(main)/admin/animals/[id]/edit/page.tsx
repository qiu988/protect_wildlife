import Link from 'next/link';
import { notFound } from 'next/navigation';
import AnimalForm from '@/components/AnimalForm';
import { createServerSupabase } from '@/lib/supabase-server';
import type { Animal } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function EditAnimalPage({ params }: { params: { id: string } }) {
  const supabase = createServerSupabase();
  const { data } = await supabase.from('animals').select('*').eq('id', params.id).maybeSingle();

  if (!data) notFound();

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/animals" className="text-xs text-stone-500 hover:text-forest-600">
          ← 返回动物管理
        </Link>
        <h1 className="mt-2 text-xl font-bold text-stone-800">编辑动物资料</h1>
        <p className="mt-1 text-sm text-stone-500">修改后点击「保存修改」即可同步到前台。</p>
      </div>

      <AnimalForm animal={data as Animal} />
    </div>
  );
}
