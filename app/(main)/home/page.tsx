import Link from 'next/link';
import Banner from '@/components/Banner';
import AssistantPanel from '@/components/AssistantPanel';
import AnimalCard from '@/components/AnimalCard';
import NewsCard from '@/components/NewsCard';
import { createServerSupabase } from '@/lib/supabase-server';
import type { Animal, NewsItem } from '@/lib/types';

// 每次访问都取最新数据（课程演示够用；上线可改成 revalidate = 60）
export const dynamic = 'force-dynamic';

const QUICK_LINKS = [
  { href: '/animals', icon: '鉴', title: '动物图鉴', desc: '按类别与等级检索物种' },
  { href: '/news', icon: '闻', title: '新闻公告', desc: '保护动态与救助指南' },
  { href: '/report', icon: '举', title: '违规举报', desc: '非法捕猎、交易、投喂' },
  { href: '/report', icon: '救', title: '救助求助', desc: '受伤受困动物紧急求助' },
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
    <div className="bg-stone-50">
      {/* 全宽轮播：首屏的视觉重心 */}
      <Banner />

      <div className="container-page pb-16">
        {/* 统计条：压在轮播上，形成层次 */}
        <section className="relative z-10 -mt-16 grid grid-cols-3 divide-x divide-stone-100 rounded-2xl border border-stone-200 bg-white shadow-[0_18px_40px_-24px_rgba(28,25,23,0.35)]">
          {stats.map((item) => (
            <div key={item.label} className="px-4 py-6 text-center sm:py-7">
              <div className="text-2xl font-black tracking-tight text-stone-900 sm:text-4xl">
                {item.value}
                <span className="ml-1 text-xs font-medium text-stone-400">{item.unit}</span>
              </div>
              <div className="mt-1.5 text-[11px] tracking-wide text-stone-500 sm:text-xs">
                {item.label}
              </div>
            </div>
          ))}
        </section>

        {/* 快捷入口 */}
        <section className="mt-16">
          <SectionTitle eyebrow="Quick access" title="快捷入口" subtitle="常用功能，一屏直达" />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {QUICK_LINKS.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group relative overflow-hidden rounded-xl border border-stone-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-forest-500/40 hover:shadow-[0_16px_34px_-22px_rgba(31,79,54,0.6)]"
              >
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-forest-50 text-base font-black text-forest-700 transition group-hover:bg-forest-600 group-hover:text-white">
                  {item.icon}
                </span>
                <div className="mt-3 flex items-center gap-1 text-sm font-bold text-stone-800">
                  {item.title}
                  <span className="translate-x-0 text-forest-600 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100">
                    →
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-stone-500">{item.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* 最新收录 */}
        <section className="mt-16">
          <SectionTitle
            eyebrow="New arrivals"
            title="最新收录"
            subtitle="近期新增的物种资料"
            moreHref="/animals"
            moreLabel="查看全部图鉴"
          />
          {animals.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {animals.map((animal) => (
                <AnimalCard key={animal.id} animal={animal} />
              ))}
            </div>
          ) : (
            <EmptyHint text="暂无物种资料，管理员可在后台「动物管理」中新增。" />
          )}
        </section>

        {/* 最新资讯 */}
        <section className="mt-16">
          <SectionTitle
            eyebrow="Updates"
            title="新闻公告"
            subtitle="保护动态与救助指南"
            moreHref="/news"
            moreLabel="查看全部"
          />
          {newsList.length > 0 ? (
            <div className="mt-6 flex flex-col gap-3">
              {newsList.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <EmptyHint text="暂无新闻公告。" />
          )}
        </section>

        {/* 底部两个模块：上报通道 + 科普助手 */}
        <section className="mt-16 grid gap-4 lg:grid-cols-2 lg:items-stretch">
          {/* 模块一：上报 */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-forest-700 p-7 sm:p-9">
            <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-emerald-400/20 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-emerald-300/10 blur-2xl" />
            <span className="pointer-events-none absolute -right-2 bottom-2 select-none text-[110px] font-black leading-none text-white/5">
              报
            </span>

            <div className="relative">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-200/80">
                Report
              </p>
              <h3 className="mt-2.5 text-xl font-black leading-snug text-white sm:text-2xl">
                发现违规，
                <br className="sm:hidden" />
                或需要救助的野生动物？
              </h3>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-forest-50/85 sm:text-sm">
                用一条上报帮它争取时间。支持匿名提交，可上传现场照片，后台核实后流转处理。
              </p>

              <ul className="mt-6 space-y-2.5">
                {[
                  '匿名提交，联系方式可留空',
                  '上传现场照片，便于核实定位',
                  '后台核实流转，跟进到「已处理」',
                ].map((line) => (
                  <li key={line} className="flex items-center gap-2 text-[11px] text-forest-50/85 sm:text-xs">
                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-white/15 text-[9px]">
                      ✓
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-7 flex flex-wrap gap-2.5">
              <Link
                href="/report"
                className="rounded-full bg-white px-6 py-2.5 text-xs font-bold text-forest-700 transition hover:bg-emerald-200 sm:text-sm"
              >
                违规举报 →
              </Link>
              <Link
                href="/report"
                className="rounded-full border border-white/35 px-6 py-2.5 text-xs font-bold text-white transition hover:bg-white/10 sm:text-sm"
              >
                救助求助
              </Link>
            </div>
          </div>

          {/* 模块二：科普助手 */}
          <AssistantPanel />
        </section>
      </div>
    </div>
  );
}

function SectionTitle({
  eyebrow,
  title,
  subtitle,
  moreHref,
  moreLabel,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  moreHref?: string;
  moreLabel?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-stone-200 pb-4">
      <div>
        {eyebrow && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-forest-600/80">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-1.5 text-lg font-black tracking-tight text-stone-900 sm:text-2xl">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-xs text-stone-500 sm:text-sm">{subtitle}</p>}
      </div>
      {moreHref && (
        <Link
          href={moreHref}
          className="shrink-0 rounded-full border border-stone-200 bg-white px-4 py-1.5 text-xs text-stone-600 transition hover:border-forest-500/40 hover:text-forest-700 sm:text-sm"
        >
          {moreLabel} →
        </Link>
      )}
    </div>
  );
}

function EmptyHint({ text }: { text: string }) {
  return (
    <div className="mt-6 rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
      {text}
    </div>
  );
}
