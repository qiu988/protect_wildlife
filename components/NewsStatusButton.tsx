'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';

// 新闻上架 / 下架切换按钮
export default function NewsStatusButton({
  id,
  status,
}: {
  id: string;
  status: 'published' | 'offline';
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const next = status === 'published' ? 'offline' : 'published';

  const handleClick = async () => {
    setLoading(true);
    const { error } = await supabase.from('news').update({ status: next }).eq('id', id);
    setLoading(false);

    if (error) {
      alert(`操作失败：${error.message}`);
      return;
    }
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="text-xs text-stone-600 hover:underline disabled:opacity-50"
    >
      {loading ? '处理中…' : status === 'published' ? '下架' : '重新上架'}
    </button>
  );
}
