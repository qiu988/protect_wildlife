import Link from 'next/link';

// 通用分页条：不依赖 JS，靠 URL 参数翻页，q / category 等筛选条件会自动带上
export default function Pagination({
  page,
  pageSize,
  total,
  basePath,
  params = {},
}: {
  page: number;
  pageSize: number;
  total: number;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;

  const buildHref = (target: number) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) search.set(key, value);
    });
    if (target > 1) search.set('page', String(target));
    const qs = search.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  // 页码窗口：当前页前后各 2 页
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 px-4 py-3">
      <p className="text-xs text-stone-500">
        第 {from}–{to} 条，共 {total} 条
      </p>
      <div className="flex items-center gap-1">
        {page > 1 ? (
          <Link
            href={buildHref(page - 1)}
            className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs text-stone-600 transition hover:border-forest-500/40 hover:text-forest-700"
          >
            上一页
          </Link>
        ) : (
          <span className="rounded-lg border border-stone-100 px-3 py-1.5 text-xs text-stone-300">
            上一页
          </span>
        )}

        {pages.map((p) => (
          <Link
            key={p}
            href={buildHref(p)}
            className={`min-w-8 rounded-lg px-2.5 py-1.5 text-center text-xs transition ${
              p === page
                ? 'bg-forest-600 font-medium text-white'
                : 'border border-stone-200 text-stone-600 hover:border-forest-500/40 hover:text-forest-700'
            }`}
          >
            {p}
          </Link>
        ))}

        {page < totalPages ? (
          <Link
            href={buildHref(page + 1)}
            className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs text-stone-600 transition hover:border-forest-500/40 hover:text-forest-700"
          >
            下一页
          </Link>
        ) : (
          <span className="rounded-lg border border-stone-100 px-3 py-1.5 text-xs text-stone-300">
            下一页
          </span>
        )}
      </div>
    </div>
  );
}
