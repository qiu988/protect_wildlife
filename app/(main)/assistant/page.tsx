import Link from 'next/link';
import AssistantPanel from '@/components/AssistantPanel';

export const metadata = {
  title: '科普助手 | 野生动物保护科普平台',
  description: '基于站内动物图鉴与资讯的科普问答：物种资料、保护等级、救助方式、举报流程。',
};

export default function AssistantPage() {
  return (
    <div className="container-page max-w-3xl py-8">
      <header className="mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-forest-600/80">
          Knowledge assistant
        </p>
        <h1 className="mt-2 text-2xl font-black text-stone-900">科普助手</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          回答问题用的是站内图鉴和资讯里的真实资料，回答里能点进对应的物种页或公告。
        </p>
      </header>

      <AssistantPanel variant="full" />

      <p className="mt-4 text-center text-[11px] leading-relaxed text-stone-400">
        回答基于本站收录的图鉴与资讯整理，仅供参考；涉及执法与救助，请联系当地林业主管部门。
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link
          href="/animals"
          className="rounded-xl border border-stone-200 bg-white p-4 transition hover:border-forest-500/40"
        >
          <p className="text-sm font-bold text-stone-800">直接翻图鉴</p>
          <p className="mt-1 text-xs text-stone-500">按类别和保护等级筛选，看完整资料</p>
        </Link>
        <Link
          href="/report"
          className="rounded-xl border border-stone-200 bg-white p-4 transition hover:border-forest-500/40"
        >
          <p className="text-sm font-bold text-stone-800">有问题要上报</p>
          <p className="mt-1 text-xs text-stone-500">违规举报 / 救助求助，可匿名提交</p>
        </Link>
      </div>
    </div>
  );
}
