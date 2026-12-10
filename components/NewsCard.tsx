import Link from 'next/link';
import type { NewsItem } from '@/lib/types';
import { formatDate } from '@/lib/constants';

export default function NewsCard({ item }: { item: NewsItem }) {
  return (
    <Link href={`/news/${item.id}`} className="card group flex gap-4 p-4 transition hover:shadow-md">
      <div className="hidden h-24 w-32 shrink-0 overflow-hidden rounded-lg bg-stone-100 sm:block">
        {item.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.cover_url}
            alt={item.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-xs text-stone-400">无封面</div>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <h3 className="line-clamp-1 text-base font-semibold text-stone-800 transition group-hover:text-forest-700">
          {item.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-stone-600">
          {item.summary || item.content.slice(0, 80)}
        </p>
        <div className="mt-auto flex items-center gap-3 text-xs text-stone-400">
          <span>{formatDate(item.published_at)}</span>
          {item.status === 'offline' && (
            <span className="badge bg-stone-100 text-stone-500">已下架</span>
          )}
        </div>
      </div>
    </Link>
  );
}
