'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';

// 通用删除按钮：传入表名和记录 id
export default function DeleteButton({
  table,
  id,
  label = '删除',
}: {
  table: 'animals' | 'news';
  id: string;
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm('确定要删除这条记录吗？删除后不可恢复。')) return;

    setLoading(true);
    const { error } = await supabase.from(table).delete().eq('id', id);
    setLoading(false);

    if (error) {
      alert(`删除失败：${error.message}`);
      return;
    }
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      className="text-xs text-red-600 hover:underline disabled:opacity-50"
    >
      {loading ? '删除中…' : label}
    </button>
  );
}
