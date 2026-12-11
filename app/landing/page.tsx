import Link from 'next/link';

// 落地页：面向首次访问者的产品介绍页（纯静态，不依赖数据库）
export const metadata = {
  title: '野生动物保护科普平台 | 认识它，才能更好地保护它',
  description:
    '一个面向公众的野生动物保护科普平台：动物图鉴、保护资讯，以及违规举报与救助求助通道。',
};

const FEATURES = [
  {
    icon: '鉴',
    title: '动物科普图鉴',
    desc: '按动物类别、保护等级筛选，查看分布、习性、生存威胁与保护措施。',
  },
  {
    icon: '闻',
    title: '保护资讯发布',
    desc: '政策解读、活动动态与救助指南，帮助公众获取权威、可读的保护信息。',
  },
  {
    icon: '举',
    title: '线索上报通道',
    desc: '违规举报与救助求助两类表单，支持匿名提交与现场照片上传。',
  },
  {
    icon: '管',
    title: '后台闭环管理',
    desc: '管理员统一维护物种资料与新闻，并将上报状态跟进到「已处理」。',
  },
];

const STEPS = [
  { title: '认识物种', desc: '在图鉴中检索，了解保护等级与生存现状' },
  { title: '发现问题', desc: '遇到受伤动物或违规行为，线上提交线索' },
  { title: '协同处置', desc: '后台核实流转，属地部门联动救助与执法' },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* 顶部条 */}
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/15 text-base font-bold">野</span>
            <span className="text-sm font-semibold">野生动物保护科普平台</span>
          </div>
          <Link
            href="/home"
            className="rounded-lg border border-white/40 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-white/15"
          >
            进入网站
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-24 pt-32 sm:px-6">
        {/* 背景照片 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/banner/beluga.jpg"
          alt="水下的白鲸"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/30" />

        <div className="relative mx-auto max-w-6xl">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
            课程实训项目 · Next.js + Tailwind CSS + Supabase
          </span>

          <h1 className="mt-6 max-w-3xl text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl">
            认识它，
            <br className="sm:hidden" />
            才能更好地保护它
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
            一个面向公众的野生动物保护科普平台：用清晰易懂的物种图鉴普及保护知识，
            用便捷的上报通道把公众线索送到管理者手里。
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/animals"
              className="rounded-lg bg-white px-6 py-3 text-sm font-medium text-forest-700 transition hover:bg-white/90"
            >
              开始浏览图鉴 →
            </Link>
            <Link
              href="/report"
              className="rounded-lg border border-white/50 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/10"
            >
              我要上报
            </Link>
          </div>

          {/* 数据条 */}
          <dl className="mt-12 grid max-w-2xl grid-cols-3 gap-4 border-t border-white/20 pt-8">
            {[
              { value: '60+', label: '重点保护物种资料' },
              { value: '2 类', label: '上报业务线' },
              { value: '3 态', label: '上报处理流转' },
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-xl font-bold text-white sm:text-2xl">{item.value}</dt>
                <dd className="mt-1 text-xs text-white/70">{item.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 底部弧形过渡 */}
        <div className="absolute inset-x-0 bottom-0 h-16 rounded-t-[50%] bg-stone-50" />
      </section>

      {/* 功能模块 */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-stone-800">一个站点，覆盖科普与治理两端</h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            前台面向普通访客，提供可读的科普内容；后台面向管理员，提供资料维护与线索处置能力。
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((item) => (
            <div key={item.title} className="card p-5">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-forest-50 text-base font-bold text-forest-700">
                {item.icon}
              </div>
              <h3 className="mt-4 text-sm font-semibold text-stone-800">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-stone-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 使用流程 */}
      <section className="bg-white py-16">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-stone-800">从认识到行动，只差三步</h2>

          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative rounded-xl border border-stone-200 p-5">
                <span className="absolute -top-3 left-5 rounded-full bg-forest-600 px-2.5 py-0.5 text-xs font-bold text-white">
                  0{i + 1}
                </span>
                <h3 className="mt-2 text-sm font-semibold text-stone-800">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-stone-600">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 结尾 CTA */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-4xl rounded-2xl bg-stone-800 px-6 py-12 text-center sm:px-12">
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            每一个物种的消失，都是不可逆的损失
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-stone-300">
            不购买、不投喂、不私自饲养野生动物。发现违规线索或需要救助的动物，请通过平台上报。
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/home"
              className="rounded-lg bg-white px-6 py-3 text-sm font-medium text-stone-800 transition hover:bg-stone-100"
            >
              进入网站首页
            </Link>
            <Link
              href="/animals"
              className="rounded-lg border border-stone-500 px-6 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
            >
              浏览动物图鉴
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} 野生动物保护科普平台 · 课程实训作品
      </footer>
    </div>
  );
}
