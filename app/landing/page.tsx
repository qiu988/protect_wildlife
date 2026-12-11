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

// 用项目里已有的物种配图做「图鉴一角」，点进去就是完整图鉴
const GALLERY = [
  { src: '/animals/panda.jpg', alt: '大熊猫', name: '大熊猫', level: '国家一级' },
  { src: '/animals/pangolin.jpg', alt: '中华穿山甲', name: '中华穿山甲', level: '国家一级' },
  { src: '/animals/crane.jpg', alt: '丹顶鹤', name: '丹顶鹤', level: '国家一级' },
  { src: '/animals/ibis.jpg', alt: '朱鹮', name: '朱鹮', level: '国家一级' },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* 顶部导航：白底毛玻璃，不再压在深色照片上 */}
      <header className="sticky top-0 z-30 border-b border-stone-100 bg-white/85 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest-600 text-base font-bold text-white">
              野
            </span>
            <span className="text-sm font-semibold text-stone-800">
              野生动物保护科普平台
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-stone-600 sm:flex">
            <Link href="/animals" className="transition hover:text-forest-700">
              动物图鉴
            </Link>
            <Link href="/news" className="transition hover:text-forest-700">
              保护资讯
            </Link>
            <Link href="/report" className="transition hover:text-forest-700">
              我要上报
            </Link>
          </nav>

          <Link href="/home" className="btn-primary h-9 px-4 text-xs sm:text-sm">
            进入网站
          </Link>
        </div>
      </header>

      {/* Hero：白底 + 右侧动物照片，浅绿柔光代替黑色遮罩 */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-40 h-[420px] w-[420px] rounded-full bg-forest-100 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-40 h-[320px] w-[320px] rounded-full bg-forest-50 blur-[100px]"
        />

        <div className="container-page relative grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="badge bg-forest-50 text-forest-700">
              课程实训项目 · Next.js + Tailwind CSS + Supabase
            </span>

            <h1 className="mt-5 text-3xl font-bold leading-tight text-stone-900 sm:text-4xl md:text-5xl">
              <span className="block">认识它，</span>
              <span className="block">
                才能更好地
                <span className="bg-gradient-to-r from-forest-500 to-forest-700 bg-clip-text text-transparent">
                  保护它
                </span>
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-base">
              一个面向公众的野生动物保护科普平台：用清晰易懂的物种图鉴普及保护知识，
              用便捷的上报通道把公众线索送到管理者手里。
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/animals" className="btn-primary px-6 py-3">
                开始浏览图鉴 →
              </Link>
              <Link href="/report" className="btn-ghost px-6 py-3">
                我要上报
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-stone-500">
              <li>✔ 无需登录即可浏览</li>
              <li>✔ 支持匿名上报</li>
              <li>✔ 数据来自公开资料</li>
            </ul>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-stone-100 pt-8">
              {[
                { value: '60+', label: '重点保护物种资料' },
                { value: '2 类', label: '上报业务线' },
                { value: '3 态', label: '上报处理流转' },
              ].map((item) => (
                <div key={item.label}>
                  <dt className="text-xl font-bold text-forest-700 sm:text-2xl">
                    {item.value}
                  </dt>
                  <dd className="mt-1 text-xs text-stone-500">{item.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* 主图 + 悬浮信息卡 */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="overflow-hidden rounded-[2rem] border border-stone-100 shadow-[0_24px_60px_-28px_rgba(29,79,54,0.35)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/animals/panda.jpg"
                alt="竹林中的大熊猫"
                className="h-[320px] w-full object-cover sm:h-[420px] lg:h-[500px]"
              />
            </div>

            <div className="card absolute -left-3 top-6 hidden w-[190px] p-4 sm:block lg:-left-6">
              <p className="text-xs text-stone-500">本周新增物种档案</p>
              <p className="mt-1 text-2xl font-bold text-forest-700">7 种</p>
              <p className="mt-1 text-[11px] text-stone-400">覆盖 5 类群</p>
            </div>

            <div className="card absolute -right-3 bottom-6 hidden w-[250px] p-4 sm:block lg:-right-6">
              <p className="text-xs font-medium text-stone-700">上报流转</p>
              <div className="mt-3 flex items-center gap-1 text-[10px] text-stone-500">
                <span className="badge whitespace-nowrap bg-amber-50 text-amber-700">待核实</span>
                <span>→</span>
                <span className="badge whitespace-nowrap bg-sky-50 text-sky-700">核实中</span>
                <span>→</span>
                <span className="badge whitespace-nowrap bg-forest-50 text-forest-700">已处理</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 功能模块 */}
      <section className="border-t border-stone-100 bg-white py-16">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-stone-900">
              一个站点，覆盖科普与治理两端
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              前台面向普通访客，提供可读的科普内容；后台面向管理员，提供资料维护与线索处置能力。
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((item) => (
              <div
                key={item.title}
                className="card p-5 transition hover:border-forest-100 hover:shadow-md"
              >
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-forest-50 text-base font-bold text-forest-700">
                  {item.icon}
                </div>
                <h3 className="mt-4 text-sm font-semibold text-stone-800">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-stone-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 图鉴一角：用真实动物照片填充版面 */}
      <section className="bg-stone-50 py-16">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-stone-900">图鉴里有什么</h2>
              <p className="mt-2 text-sm text-stone-600">
                每个物种都有分布、习性、威胁与保护措施，配图可替换。
              </p>
            </div>
            <Link
              href="/animals"
              className="text-sm font-medium text-forest-700 transition hover:text-forest-600"
            >
              查看全部物种 →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {GALLERY.map((item) => (
              <Link
                key={item.name}
                href="/animals"
                className="group overflow-hidden rounded-2xl border border-stone-200 bg-white"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm font-medium text-stone-800">
                    {item.name}
                  </span>
                  <span className="badge bg-forest-50 text-forest-700">
                    {item.level}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 使用流程 */}
      <section className="bg-white py-16">
        <div className="container-page">
          <h2 className="text-center text-2xl font-bold text-stone-900">
            从认识到行动，只差三步
          </h2>

          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="relative rounded-2xl border border-stone-200 bg-white p-5"
              >
                <span className="absolute -top-3 left-5 rounded-full bg-forest-600 px-2.5 py-0.5 text-xs font-bold text-white">
                  0{i + 1}
                </span>
                <h3 className="mt-2 text-sm font-semibold text-stone-800">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-stone-600">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 结尾 CTA：浅绿渐变，不再是深灰块 */}
      <section className="pb-16">
        <div className="container-page">
          <div className="rounded-3xl border border-forest-100 bg-gradient-to-br from-forest-50 via-white to-forest-50 px-6 py-12 text-center sm:px-12">
            <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
              每一个物种的消失，都是不可逆的损失
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-stone-600">
              不购买、不投喂、不私自饲养野生动物。发现违规线索或需要救助的动物，请通过平台上报。
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/home" className="btn-primary px-6 py-3">
                进入网站首页
              </Link>
              <Link href="/animals" className="btn-ghost px-6 py-3">
                浏览动物图鉴
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} 野生动物保护科普平台 · 课程实训作品
      </footer>
    </div>
  );
}