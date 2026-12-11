'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';

// 管理员登录页：使用 Supabase Auth 邮箱 + 密码登录
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (authError) {
      setError(`登录失败：${authError.message}`);
      return;
    }

    // 登录成功后跳后台，由 /admin/layout 再校验是否为管理员
    router.push('/admin');
    router.refresh();
  };

  return (
    <div className="container-page flex min-h-[70vh] max-w-md flex-col justify-center py-10">
      <div className="card p-6 sm:p-8">
        <h1 className="text-xl font-bold text-stone-800">管理员登录</h1>
        <p className="mt-2 text-xs text-stone-500">
          仅限后台管理员账号登录，访客无需登录即可浏览全部科普内容。
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="label">邮箱</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              autoComplete="username"
              required
            />
          </div>
          <div>
            <label className="label">密码</label>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? '登录中…' : '登录'}
          </button>
        </form>

        <div className="mt-6 border-t border-stone-200 pt-4 text-xs text-stone-500">
          账号由 Supabase Authentication 创建，并在 admins 表中授权。
          <Link href="/home" className="ml-1 text-forest-600 hover:underline">
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}
