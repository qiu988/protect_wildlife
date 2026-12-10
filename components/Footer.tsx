import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-md">
          <div className="flex items-center gap-2 text-sm font-semibold text-stone-800">
            <span className="grid h-6 w-6 place-items-center rounded bg-forest-600 text-xs font-bold text-white">野</span>
            <span>野生动物保护科普平台</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-stone-500">
            本站为软件工程课程实训作品，用于野生动物科普宣传与线索上报演示。
            发现受伤或受困的野生动物，请及时联系当地林业主管部门。
          </p>
        </div>

        <div className="flex flex-wrap gap-x-10 gap-y-2 text-xs text-stone-500">
          <div className="flex flex-col gap-2">
            <span className="font-medium text-stone-700">浏览</span>
            <Link href="/animals" className="hover:text-forest-600">
              动物图鉴
            </Link>
            <Link href="/news" className="hover:text-forest-600">
              新闻公告
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium text-stone-700">参与</span>
            <Link href="/report" className="hover:text-forest-600">
              违规举报
            </Link>
            <Link href="/report" className="hover:text-forest-600">
              救助求助
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium text-stone-700">关于</span>
            <Link href="/landing" className="hover:text-forest-600">
              平台介绍页
            </Link>
            <Link href="/login" className="hover:text-forest-600">
              管理员登录
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-stone-100 py-4 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} 野生动物保护科普平台 · Next.js + Tailwind CSS + Supabase
      </div>
    </footer>
  );
}
