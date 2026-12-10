'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { REPORT_STATUSES } from '@/lib/constants';

// 上报处理状态下拉框：修改后立即写库
export default function ReportStatusSelect({
  id,
  status: initial,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initial);
  const [saving, setSaving] = useState(false);

  const handleChange = async (value: string) => {
    setSaving(true);
    setStatus(value);
    const { error } = await supabase
      .from('reports')
      .update({ status: value })
      .eq('id', id);
    setSaving(false);

    if (error) {
      alert(`更新失败：${error.message}`);
      setStatus(initial);
      return;
    }
    router.refresh();
  };

  return (
    <select
      className="input !w-28 !py-1 text-xs"
      value={status}
      disabled={saving}
      onChange={(e) => handleChange(e.target.value)}
    >
      {REPORT_STATUSES.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );
}
