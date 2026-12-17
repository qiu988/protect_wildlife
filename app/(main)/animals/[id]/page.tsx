import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createServerSupabase } from '@/lib/supabase-server';
import type { Animal } from '@/lib/types';
import { ENDANGERED_BADGE, PROTECTION_BADGE, formatDate } from '@/lib/constants';

export const dynamic = 'force-dynamic';

// 详情页展示的正文段落配置：分布与习性放前面，是访客最想先看的两块
const SECTIONS: { key: keyof Animal; title: string; icon: string }[] = [
  { key: 'distribution', title: '分布区域', icon: '域' },
  { key: 'habits', title: '生活习性', icon: '习' },
  { key: 'threats', title: '生存威胁', icon: '威' },
  { key: 'measures', title: '保护措施', icon: '护' },
];

export default async function AnimalDetailPage({ params }: { params: { id: string } }) {
  const supabase = createServerSupabase();
  const { data } = await supabase.from('animals').select('*').eq('id', params.id).maybeSingle();

  if (!data) notFound();
  const animal = data as Animal;

  return (
    <div className="container-page py-8">
      {/* 面包屑 */}
      <nav className="text-xs text-stone-500">
        <Link href="/home" className="hover:text-forest-600">
          首页
        </Link>
        <span className="mx-2">/</span>
        <Link href="/animals" className="hover:text-forest-600">
          动物图鉴
        </Link>
        <span className="mx-2">/</span>
        <span className="text-stone-700">{animal.name}</span>
      </nav>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        {/* 配图 */}
        <div className="card overflow-hidden">
          <div className="aspect-[4/3] w-full bg-stone-100">
            {animal.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={animal.image_url} alt={animal.name} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-sm text-stone-400">暂无配图</div>
            )}
          </div>
        </div>

        {/* 基本信息 */}
        <div className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`badge ${PROTECTION_BADGE[animal.protection_level] ?? PROTECTION_BADGE['未列入']}`}
            >
              {animal.protection_level}
            </span>
            <span
              className={`badge ${ENDANGERED_BADGE[animal.endangered_level] ?? ENDANGERED_BADGE['未评估']}`}
            >
              濒危等级：{animal.endangered_level}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold text-stone-800 sm:text-3xl">{animal.name}</h1>
          {animal.alias && <p className="mt-1 text-sm text-stone-500">别名：{animal.alias}</p>}

          {animal.summary && (
            <p className="mt-4 rounded-lg bg-forest-50 px-4 py-3 text-sm leading-relaxed text-forest-700">
              {animal.summary}
            </p>
          )}

          <dl className="mt-5 space-y-3 text-sm">
            <Row label="类别" value={animal.category} />
            <Row label="保护等级" value={animal.protection_level} />
            <Row label="濒危等级" value={animal.endangered_level} />
            <Row label="资料更新" value={formatDate(animal.updated_at)} />
          </dl>
        </div>
      </div>

      {/* 科普正文 */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {SECTIONS.map((section) => (
          <section key={section.title} className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-stone-800">
              <span className="grid h-6 w-6 place-items-center rounded bg-forest-50 text-[11px] font-bold text-forest-700">
                {section.icon}
              </span>
              {section.title}
            </h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-stone-600">
              {(animal[section.key] as string) || '暂无资料'}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/animals" className="btn-ghost">
          ← 返回图鉴
        </Link>
        <Link href="/report" className="btn-primary">
          发现违规行为？我要上报
        </Link>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 border-b border-stone-100 pb-2 last:border-0">
      <dt className="w-20 shrink-0 text-stone-500">{label}</dt>
      <dd className="text-stone-800">{value}</dd>
    </div>
  );
}
