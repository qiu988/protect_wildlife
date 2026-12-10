// 站点公用的枚举与展示配置

export const ANIMAL_CATEGORIES = [
  '哺乳类',
  '鸟类',
  '爬行类',
  '两栖类',
  '鱼类',
  '昆虫',
  '其他',
] as const;

export const PROTECTION_LEVELS = [
  '国家一级',
  '国家二级',
  '三有动物',
  '省级重点',
  '未列入',
] as const;

export const ENDANGERED_LEVELS = [
  '极危',
  '濒危',
  '易危',
  '近危',
  '无危',
  '未评估',
] as const;

// 保护等级徽章配色
export const PROTECTION_BADGE: Record<string, string> = {
  国家一级: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  国家二级: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
  三有动物: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  省级重点: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
  未列入: 'bg-stone-100 text-stone-600 ring-1 ring-stone-200',
};

// 濒危等级徽章配色
export const ENDANGERED_BADGE: Record<string, string> = {
  极危: 'bg-red-600 text-white',
  濒危: 'bg-red-100 text-red-700',
  易危: 'bg-orange-100 text-orange-700',
  近危: 'bg-yellow-100 text-yellow-800',
  无危: 'bg-emerald-100 text-emerald-700',
  未评估: 'bg-stone-100 text-stone-600',
};

// 上报类型
export const REPORT_TYPES: { value: 'violation' | 'rescue'; label: string; desc: string }[] = [
  { value: 'violation', label: '违规举报', desc: '非法捕猎、交易、投喂、伤害野生动物等行为' },
  { value: 'rescue', label: '野生动物救助', desc: '受伤、受困、落巢、误入居民区的野生动物' },
];

// 上报处理状态
export const REPORT_STATUSES: {
  value: 'pending' | 'verifying' | 'resolved';
  label: string;
  badge: string;
}[] = [
  { value: 'pending', label: '待核实', badge: 'bg-amber-100 text-amber-800' },
  { value: 'verifying', label: '核实中', badge: 'bg-sky-100 text-sky-800' },
  { value: 'resolved', label: '已处理', badge: 'bg-emerald-100 text-emerald-800' },
];

export function reportTypeLabel(type: string) {
  return type === 'violation' ? '违规举报' : '野生动物救助';
}

export function reportStatusInfo(status: string) {
  return REPORT_STATUSES.find((s) => s.value === status) ?? REPORT_STATUSES[0];
}

export function formatDate(value?: string | null) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function formatDateTime(value?: string | null) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${formatDate(value)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
