'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

// 落地页：面向首次访问者的产品介绍页（纯静态，不依赖数据库）
// 动效说明：滚动进入视口时给 .reveal 元素加 .is-in，全部走 CSS transition，不引入额外动画库

const FEATURES = [
  {
    icon: '鉴',
    title: '动物科普图鉴',
    desc: '按类别与保护等级筛选，一页看懂分布、习性、生存威胁与保护措施。',
  },
  {
    icon: '闻',
    title: '保护资讯发布',
    desc: '政策解读、活动动态与救助指南，把权威信息翻译成公众读得懂的话。',
  },
  {
    icon: '举',
    title: '线索上报通道',
    desc: '违规举报与救助求助两条业务线，支持匿名提交与现场照片上传。',
  },
  {
    icon: '管',
    title: '后台闭环管理',
    desc: '管理员统一维护物种与资讯，把每条上报跟进到「已处理」。',
  },
];

const STEPS = [
  { title: '认识物种', desc: '在图鉴里检索，先知道它是谁、还剩多少' },
  { title: '发现问题', desc: '遇到受伤个体或违规行为，线上提交线索' },
  { title: '协同处置', desc: '后台核实流转，属地部门联动救助与执法' },
];

// 展示用的重点物种（与数据库中的示例数据一致）
const SPECIES = [
  { name: '大熊猫', alias: '国宝', image: '/animals/panda.jpg', level: '国家一级', risk: '易危' },
  { name: '朱鹮', alias: '东方宝石', image: '/animals/ibis.jpg', level: '国家一级', risk: '濒危' },
  { name: '中华穿山甲', alias: '森林卫士', image: '/animals/pangolin.jpg', level: '国家一级', risk: '极危' },
  { name: '扬子鳄', alias: '活化石', image: '/animals/alligator.jpg', level: '国家一级', risk: '极危' },
  { name: '大鲵', alias: '娃娃鱼', image: '/animals/salamander.jpg', level: '国家二级', risk: '极危' },
  { name: '丹顶鹤', alias: '仙鹤', image: '/animals/crane.jpg', level: '国家一级', risk: '易危' },
  { name: '中华鲟', alias: '水中大熊猫', image: '/animals/sturgeon.jpg', level: '国家一级', risk: '极危' },
  { name: '雪豹', alias: '雪山之王', image: '/animals/snow_leopard.jpg', level: '国家一级', risk: '易危' },
  { name: '绿孔雀', alias: '越鸟', image: '/animals/green_peafowl.jpg', level: '国家一级', risk: '极危' },
  { name: '滇金丝猴', alias: '雪山精灵', image: '/animals/snub_monkey.jpg', level: '国家一级', risk: '濒危' },
  { name: '金斑喙凤蝶', alias: '蝶中皇后', image: '/animals/birdwing.jpg', level: '国家一级', risk: '濒危' },
  { name: '中国鲎', alias: '马蹄蟹', image: '/animals/horseshoe_crab.jpg', level: '国家二级', risk: '濒危' },
];

export default function LandingPage() {
  // 首屏数据条：读库里的真实数量，读不到时用示例数据兜底
  const [counts, setCounts] = useState({ species: 7, categories: 5 });

  useEffect(() => {
    let alive = true;
    (async () => {
      const [species, categoryRows] = await Promise.all([
        supabase.from('animals').select('id', { count: 'exact', head: true }),
        supabase.from('animals').select('category'),
      ]);
      if (!alive) return;
      const categories = new Set(
        (categoryRows.data ?? []).map((row: { category: string }) => row.category),
      );
      setCounts({
        species: species.count ?? 7,
        categories: categories.size || 5,
      });
    })();
    return () => {
      alive = false;
    };
  }, []);

  // 数据冲击三段
  const facts = [
    { value: '100 万+', label: '个物种面临灭绝威胁', note: 'IPBES 2019 全球评估' },
    { value: '7300+', label: '种脊椎动物分布在中国', note: '中国生物多样性红色名录' },
    {
      value: `${counts.species} / ${counts.categories}`,
      label: '重点物种 / 类群已收录',
      note: '本站数据库实时统计',
    },
  ];

  // 滚动显现：进入视口 12% 时点亮
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  return (
    <div className="bg-stone-950">
      {/* ============ 首屏 ============ */}
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
        <img
          src="/banner/beluga.jpg"
          alt="深海中游动的白鲸"
          className="hero-zoom absolute inset-0 h-full w-full object-cover"
        />
        {/* 遮罩：压暗 + 顶部导航可读 */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-black/60" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-stone-950 to-transparent" />

        {/* 顶部导航 */}
        <header className="relative z-20">
          <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-base font-black text-white ring-1 ring-white/25 backdrop-blur">
                野
              </span>
              <span className="text-sm font-semibold tracking-wide text-white/90">
                野生动物保护科普平台
              </span>
            </div>
            <Link
              href="/home"
              className="rounded-full border border-white/35 px-5 py-2 text-xs font-medium text-white backdrop-blur transition hover:border-white hover:bg-white hover:text-stone-900"
            >
              进入网站
            </Link>
          </div>
        </header>

        {/* 主视觉文案 */}
        <div className="relative z-10 flex flex-1 items-center">
          <div className="mx-auto w-full max-w-6xl px-5 pb-12 pt-10 sm:px-8">
            <p className="reveal flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-emerald-300/90">
              <span className="h-px w-10 bg-emerald-300/60" />
              Wildlife Conservation · 课程实训项目
            </p>

            <h1 className="reveal mt-7 text-[2.6rem] font-black leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl" style={{ ['--reveal-delay' as string]: '80ms' }}>
              认识它，
              <br />
              才能更好地
              <span className="text-outline"> 保护 </span>
              它
            </h1>

            <p
              className="reveal mt-7 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base"
              style={{ ['--reveal-delay' as string]: '180ms' }}
            >
              一个面向公众的野生动物保护科普平台：用能读懂的物种图鉴普及知识，
              用一条上报通道把公众线索直接送到管理者手里。
            </p>

            <div
              className="reveal mt-10 flex flex-wrap items-center gap-3"
              style={{ ['--reveal-delay' as string]: '260ms' }}
            >
              <Link
                href="/home"
                className="group inline-flex items-center gap-2 rounded-full bg-emerald-400 px-7 py-3.5 text-sm font-bold text-stone-950 shadow-[0_10px_40px_-12px_rgba(52,211,153,0.8)] transition hover:bg-emerald-300"
              >
                进入网站
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
              <Link
                href="/report"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-medium text-white backdrop-blur transition hover:border-white/70 hover:bg-white/10"
              >
                我要上报
              </Link>
            </div>
          </div>
        </div>

        {/* 首屏底部数据条 */}
        <div className="relative z-10 border-t border-white/10">
          <dl className="mx-auto grid w-full max-w-6xl grid-cols-3 divide-x divide-white/10 px-5 sm:px-8">
            {[
              { v: String(counts.species), l: '物种资料' },
              { v: String(counts.categories), l: '动物类群' },
              { v: '2 类', l: '上报业务线' },
            ].map((it) => (
              <div key={it.l} className="px-3 py-6 first:pl-0">
                <dt className="text-xl font-bold text-white sm:text-2xl">{it.v}</dt>
                <dd className="mt-1 text-[11px] tracking-wide text-white/55">{it.l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="pointer-events-none absolute bottom-24 left-1/2 z-10 hidden -translate-x-1/2 md:block">
          <div className="floaty flex flex-col items-center gap-2 text-white/45">
            <span className="text-[10px] tracking-[0.3em]">SCROLL</span>
            <span className="h-10 w-px bg-gradient-to-b from-white/50 to-transparent" />
          </div>
        </div>
      </section>

      {/* ============ 它们，正在消失 ============ */}
      <section className="relative bg-stone-950 pb-4 pt-20 sm:pt-28">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="reveal max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-emerald-400/80">
              They are disappearing
            </p>
            <h2 className="mt-4 text-3xl font-black leading-tight text-white sm:text-4xl">
              它们，
              <span className="text-emerald-400">正在消失</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-400">
              下面每一个名字背后，都是一条正在下降的种群曲线。认识它们，是保护的第一步。
            </p>
          </div>
        </div>

        {/* 横向滚动的物种卡片 */}
        <div
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pr-5 pb-6 sm:pr-8"
          style={{
            // 左侧留白与正文容器对齐，同时让卡片向右出血
            paddingLeft: 'max(1.25rem, calc((100vw - 72rem) / 2 + 1.25rem))',
            scrollPaddingLeft: 'max(1.25rem, calc((100vw - 72rem) / 2 + 1.25rem))',
          }}
        >
          {SPECIES.map((s, i) => (
            <article
              key={s.name}
              className="reveal group relative w-[74%] shrink-0 snap-start overflow-hidden rounded-2xl bg-stone-900 ring-1 ring-white/10 sm:w-[300px]"
              style={{ ['--reveal-delay' as string]: `${i * 70}ms` }}
            >
              <div className="relative h-[300px] sm:h-[340px]">
                <img
                  src={s.image}
                  alt={s.name}
                  className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-red-500/90 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white">
                  {s.risk}
                </span>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[11px] tracking-wide text-emerald-300/90">{s.level}</p>
                  <h3 className="mt-1 text-lg font-bold text-white">{s.name}</h3>
                  <p className="mt-0.5 text-[11px] text-white/55">{s.alias}</p>
                </div>
              </div>
            </article>
          ))}
          <div className="w-1 shrink-0" />
        </div>

        <p className="mx-auto w-full max-w-6xl px-5 pb-6 text-[11px] text-stone-500 sm:px-8">
          ← 左右滑动查看全部物种
        </p>
      </section>

      {/* ============ 数据冲击 ============ */}
      <section className="relative overflow-hidden border-y border-white/5 bg-gradient-to-b from-stone-950 to-emerald-950/40 py-20">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="grid gap-10 md:grid-cols-3">
            {facts.map((f, i) => (
              <div
                key={f.value}
                className="reveal border-l border-emerald-400/40 pl-5"
                style={{ ['--reveal-delay' as string]: `${i * 110}ms` }}
              >
                <p className="text-4xl font-black tracking-tight text-white sm:text-5xl">{f.value}</p>
                <p className="mt-3 text-sm text-stone-300">{f.label}</p>
                <p className="mt-1 text-[11px] text-stone-500">{f.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 功能矩阵 ============ */}
      <section className="bg-stone-50 py-20 sm:py-28">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="reveal mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-forest-600">
              What it does
            </p>
            <h2 className="mt-4 text-3xl font-black leading-tight text-stone-900 sm:text-4xl">
              一个站点，连接科普与治理两端
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-600">
              前台给普通访客看得懂的内容，后台给管理员用得顺的工具，中间用一条上报通道串起来。
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="reveal group relative overflow-hidden rounded-2xl border border-stone-200 bg-white p-6 transition duration-300 hover:-translate-y-1.5 hover:border-forest-500/40 hover:shadow-[0_18px_40px_-24px_rgba(31,79,54,0.55)]"
                style={{ ['--reveal-delay' as string]: `${i * 90}ms` }}
              >
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-forest-50 text-lg font-black text-forest-700 transition group-hover:bg-forest-600 group-hover:text-white">
                  {f.icon}
                </span>
                <h3 className="mt-5 text-base font-bold text-stone-900">{f.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-stone-600">{f.desc}</p>
                <span className="absolute -right-6 -top-6 text-[80px] font-black leading-none text-stone-100 transition group-hover:text-forest-50">
                  {`0${i + 1}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 三步流程 ============ */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="reveal max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-forest-600">
              How it works
            </p>
            <h2 className="mt-4 text-3xl font-black leading-tight text-stone-900 sm:text-4xl">
              从认识到行动，只差三步
            </h2>
          </div>

          <ol className="relative mt-14 grid gap-8 md:grid-cols-3">
            <span className="absolute left-0 top-6 hidden h-px w-full bg-gradient-to-r from-forest-500/50 via-forest-500/25 to-transparent md:block" />
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="reveal relative"
                style={{ ['--reveal-delay' as string]: `${i * 120}ms` }}
              >
                <span className="relative z-10 grid h-12 w-12 place-items-center rounded-full bg-forest-600 text-sm font-black text-white shadow-[0_0_0_6px_#fff]">
                  0{i + 1}
                </span>
                <h3 className="mt-5 text-base font-bold text-stone-900">{s.title}</h3>
                <p className="mt-2 max-w-xs text-xs leading-relaxed text-stone-600">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============ 结尾 CTA ============ */}
      <section className="relative overflow-hidden">
        <img
          src="/banner/panda.jpg"
          alt="竹林中的大熊猫"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-stone-950/80" />
        <div className="relative mx-auto w-full max-w-4xl px-5 py-24 text-center sm:px-8 sm:py-32">
          <h2 className="reveal text-3xl font-black leading-tight text-white sm:text-5xl">
            每一个物种的消失，
            <br className="hidden sm:block" />
            都是不可逆的损失
          </h2>
          <p
            className="reveal mx-auto mt-6 max-w-xl text-sm leading-relaxed text-white/70"
            style={{ ['--reveal-delay' as string]: '100ms' }}
          >
            不购买、不投喂、不私自饲养野生动物。发现违规线索或需要救助的动物，请通过平台上报。
          </p>
          <div
            className="reveal mt-10 flex flex-wrap justify-center gap-3"
            style={{ ['--reveal-delay' as string]: '180ms' }}
          >
            <Link
              href="/home"
              className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-stone-900 transition hover:bg-emerald-300"
            >
              进入网站
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
            <Link
              href="/animals"
              className="inline-flex items-center gap-2 rounded-full border border-white/35 px-7 py-3.5 text-sm font-medium text-white transition hover:bg-white/10"
            >
              浏览动物图鉴
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-stone-950 py-8 text-center text-[11px] text-stone-500">
        © {new Date().getFullYear()} 野生动物保护科普平台 · Next.js + Tailwind CSS + Supabase 课程实训作品
      </footer>
    </div>
  );
}
