'use client';

import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

// 退出登录：清掉本地会话后回首页
export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="w-full rounded-lg px-3 py-2 text-left text-sm text-stone-600 transition hover:bg-stone-100"
    >
      退出登录
    </button>
  );
}
