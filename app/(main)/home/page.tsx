import Link from 'next/link';
import Banner from '@/components/Banner';
import AnimalCard from '@/components/AnimalCard';
import NewsCard from '@/components/NewsCard';
import { createServerSupabase } from '@/lib/supabase-server';
import type { Animal, NewsItem } from '@/lib/types';

// 每次访问都取最新数据（课程演示够用；上线可改成 revalidate = 60）
export const dynamic = 'force-dynamic';

const QUICK_LINKS = [
  { href: '/animals', icon: '鉴', title: '动物图鉴', desc: '按类别与保护等级检索物种资料' },
  { href: '/news', icon: '闻', title: '新闻公告', desc: '保护动态、政策解读与救助指南' },
  { href: '/report', icon: '举', title: '违规举报', desc: '发现非法捕猎、交易、投喂行为' },
  { href: '/report', icon: '救', title: '救助求助', desc: '受伤、受困野生动物紧急求助' },
];

export default async function HomePage() {
  const supabase = createServerSupabase();

  // 三个统计数字 + 两组推荐内容
  const [animalCount, newsCount, categoryCount, latestAnimals, latestNews] = await Promise.all([
    supabase.from('animals').select('id', { count: 'exact', head: true }),
    supabase.from('news').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('animals').select('category'),
    supabase
      .from('animals')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(3),
    supabase
      .from('news')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(3),
  ]);

  const categories = new Set((categoryCount.data ?? []).map((row: { category: string }) => row.category));
  const animals = (latestAnimals.data ?? []) as Animal[];
  const newsList = (latestNews.data ?? []) as NewsItem[];

  const stats = [
    { label: '收录物种', value: animalCount.count ?? 0, unit: '种' },
    { label: '科普资讯', value: newsCount.count ?? 0, unit: '篇' },
    { label: '保护类别', value: categories.size, unit: '类' },
  ];

  return (
    <div className="container-page space-y-12 py-6 sm:py-8">
      {/* 轮播 banner */}
      <Banner />

      {/* 统计卡片 */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((item) => (
          <div key={item.label} className="card p-4 text-center sm:p-6">
            <div className="text-2xl font-bold text-forest-700 sm:text-3xl">
              {item.value}
              <span className="ml-1 text-sm font-normal text-stone-500">{item.unit}</span>
            </div>
            <div className="mt-1 text-xs text-stone-500 sm:text-sm">{item.label}</div>
          </div>
        ))}
      </section>

      {/* 快捷导航 */}
      <section>
        <SectionTitle title="快捷入口" subtitle="常用功能一屏直达" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="card group p-4 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-forest-50 text-base font-bold text-forest-700">
                {item.icon}
              </div>
              <div className="mt-2 text-sm font-semibold text-stone-800 group-hover:text-forest-700">
                {item.title}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-stone-500">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 最新收录 */}
      <section>
        <SectionTitle
          title="最新收录"
          subtitle="近期新增的物种资料"
          moreHref="/animals"
          moreLabel="查看全部图鉴"
        />
        {animals.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {animals.map((animal) => (
              <AnimalCard key={animal.id} animal={animal} />
            ))}
          </div>
        ) : (
          <EmptyHint text="暂无物种资料，管理员可在后台「动物管理」中新增。" />
        )}
      </section>

      {/* 最新资讯 */}
      <section>
        <SectionTitle
          title="新闻公告"
          subtitle="保护动态与救助指南"
          moreHref="/news"
          moreLabel="查看全部"
        />
        {newsList.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3">
            {newsList.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <EmptyHint text="暂无新闻公告。" />
        )}
      </section>

      {/* 行动号召 */}
      <section className="overflow-hidden rounded-2xl bg-forest-600 px-6 py-10 text-center sm:px-12">
        <h3 className="text-xl font-bold text-white sm:text-2xl">发现违规或需要救助的野生动物？</h3>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-forest-50">
          用一条上报帮助我们更快处置。支持匿名提交，可上传现场照片。
        </p>
        <Link
          href="/report"
          className="mt-6 inline-block rounded-lg bg-white px-6 py-2.5 text-sm font-medium text-forest-700 transition hover:bg-forest-50"
        >
          立即上报
        </Link>
      </section>
    </div>
  );
}

function SectionTitle({
  title,
  subtitle,
  moreHref,
  moreLabel,
}: {
  title: string;
  subtitle?: string;
  moreHref?: string;
  moreLabel?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="text-lg font-bold text-stone-800 sm:text-xl">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-stone-500 sm:text-sm">{subtitle}</p>}
      </div>
      {moreHref && (
        <Link href={moreHref} className="shrink-0 text-xs text-forest-600 hover:underline sm:text-sm">
          {moreLabel} →
        </Link>
      )}
    </div>
  );
}

function EmptyHint({ text }: { text: string }) {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
      {text}
    </div>
  );
}
