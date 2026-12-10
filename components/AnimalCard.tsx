import Link from 'next/link';
import type { Animal } from '@/lib/types';
import { ENDANGERED_BADGE, PROTECTION_BADGE } from '@/lib/constants';

export default function AnimalCard({ animal }: { animal: Animal }) {
  return (
    <Link
      href={`/animals/${animal.id}`}
      className="card group flex flex-col overflow-hidden transition hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full bg-stone-100">
        {animal.image_url ? (
          // 图片来自 Supabase Storage，尺寸不固定，用 img 更省事
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={animal.image_url}
            alt={animal.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-sm text-stone-400">暂无配图</div>
        )}
        <span
          className={`badge absolute left-3 top-3 ${
            PROTECTION_BADGE[animal.protection_level] ?? PROTECTION_BADGE['未列入']
          }`}
        >
          {animal.protection_level}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-stone-800">{animal.name}</h3>
          <span className="shrink-0 text-xs text-stone-400">{animal.category}</span>
        </div>

        {animal.alias && <p className="text-xs text-stone-500">别名：{animal.alias}</p>}

        <p className="line-clamp-2 text-sm leading-relaxed text-stone-600">
          {animal.summary || '暂无简介'}
        </p>

        <div className="mt-auto flex items-center gap-2 pt-2">
          <span
            className={`badge ${ENDANGERED_BADGE[animal.endangered_level] ?? ENDANGERED_BADGE['未评估']}`}
          >
            {animal.endangered_level}
          </span>
        </div>
      </div>
    </Link>
  );
}
