import ReportForm from '@/components/ReportForm';

export const metadata = {
  title: '我要上报 | 野生动物保护科普平台',
};

export default function ReportPage() {
  return (
    <div className="container-page max-w-4xl space-y-6 py-8">
      <header>
        <h1 className="text-2xl font-bold text-stone-800">我要上报</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          请根据实际情况选择上报类型。提交后由工作人员核实处理，联系方式可留空匿名提交。
        </p>
      </header>

      {/* 处理流程说明 */}
      <ol className="grid gap-3 sm:grid-cols-3">
        {[
          { step: '1', title: '提交信息', desc: '填写地点、时间、描述并上传照片' },
          { step: '2', title: '后台核实', desc: '管理员查看线索，状态更新为「核实中」' },
          { step: '3', title: '联动处置', desc: '联系属地部门处理后标记「已处理」' },
        ].map((item) => (
          <li key={item.step} className="card flex gap-3 p-4">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest-600 text-xs font-bold text-white">
              {item.step}
            </span>
            <div>
              <div className="text-sm font-semibold text-stone-800">{item.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-stone-500">{item.desc}</p>
            </div>
          </li>
        ))}
      </ol>

      <ReportForm />

      {/* 紧急提示 */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <strong>紧急情况请注意：</strong>
        遇到受伤、受困的野生动物，请勿自行捕捉、投喂或带回家饲养，保持安全距离并尽快联系当地林业主管部门或野生动物救护中心。
      </div>
    </div>
  );
}
