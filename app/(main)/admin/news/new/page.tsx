import Link from 'next/link';
import NewsForm from '@/components/NewsForm';

export const metadata = { title: '发布新闻 | 管理后台' };

export default function NewNewsPage() {
  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/news" className="text-xs text-stone-500 hover:text-forest-600">
          ← 返回新闻管理
        </Link>
        <h1 className="mt-2 text-xl font-bold text-stone-800">发布新闻</h1>
        <p className="mt-1 text-sm text-stone-500">
          状态选择「已发布」后立即出现在前台新闻列表；也可以先存为「已下架」，稍后再上架。
        </p>
      </div>

      <NewsForm />
    </div>
  );
}
