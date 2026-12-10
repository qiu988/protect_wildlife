'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import ImageUpload from './ImageUpload';
import { supabase } from '@/lib/supabase';
import type { NewsItem } from '@/lib/types';

type Props = { news?: NewsItem };

// 新闻新增 / 编辑表单
export default function NewsForm({ news }: Props) {
  const router = useRouter();
  const isEdit = Boolean(news);

  const [title, setTitle] = useState(news?.title ?? '');
  const [summary, setSummary] = useState(news?.summary ?? '');
  const [content, setContent] = useState(news?.content ?? '');
  const [status, setStatus] = useState<'published' | 'offline'>(news?.status ?? 'published');
  const [coverUrl, setCoverUrl] = useState<string | null>(news?.cover_url ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !content.trim()) {
      setError('标题和正文不能为空');
      return;
    }

    setSaving(true);
    const payload = { title, summary, content, status, cover_url: coverUrl };

    const { error: dbError } = isEdit
      ? await supabase.from('news').update(payload).eq('id', news!.id)
      : await supabase.from('news').insert(payload);

    setSaving(false);

    if (dbError) {
      setError(`保存失败：${dbError.message}`);
      return;
    }

    router.push('/admin/news');
    router.refresh();
  };

  return (
    <form className="card space-y-5 p-5" onSubmit={handleSubmit}>
      <div>
        <label className="label">标题 *</label>
        <input
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例如：本市开展野生动物保护宣传月活动"
        />
      </div>

      <div>
        <label className="label">摘要</label>
        <input
          className="input"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="列表页展示的一句话摘要"
        />
      </div>

      <div>
        <label className="label">正文 *（换行即分段）</label>
        <textarea
          className="input min-h-[240px]"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="新闻正文内容"
        />
      </div>

      <div className="sm:w-64">
        <label className="label">发布状态</label>
        <select
          className="input"
          value={status}
          onChange={(e) => setStatus(e.target.value as 'published' | 'offline')}
        >
          <option value="published">已发布（前台可见）</option>
          <option value="offline">已下架（前台不可见）</option>
        </select>
      </div>

      <ImageUpload folder="news" value={coverUrl} onChange={setCoverUrl} />

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="flex gap-3">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? '保存中…' : isEdit ? '保存修改' : '发布新闻'}
        </button>
        <button type="button" className="btn-ghost" onClick={() => router.back()}>
          取消
        </button>
      </div>
    </form>
  );
}
