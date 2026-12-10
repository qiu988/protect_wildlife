'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import ImageUpload from './ImageUpload';
import { supabase } from '@/lib/supabase';
import type { Animal } from '@/lib/types';
import { ANIMAL_CATEGORIES, ENDANGERED_LEVELS, PROTECTION_LEVELS } from '@/lib/constants';

type Props = { animal?: Animal };

// 动物新增 / 编辑表单（同一个组件，靠是否传入 animal 区分模式）
export default function AnimalForm({ animal }: Props) {
  const router = useRouter();
  const isEdit = Boolean(animal);

  const [form, setForm] = useState({
    name: animal?.name ?? '',
    alias: animal?.alias ?? '',
    category: animal?.category ?? ANIMAL_CATEGORIES[0],
    protection_level: animal?.protection_level ?? PROTECTION_LEVELS[0],
    endangered_level: animal?.endangered_level ?? ENDANGERED_LEVELS[0],
    summary: animal?.summary ?? '',
    distribution: animal?.distribution ?? '',
    habits: animal?.habits ?? '',
    threats: animal?.threats ?? '',
    measures: animal?.measures ?? '',
  });
  const [imageUrl, setImageUrl] = useState<string | null>(animal?.image_url ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setField = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim()) {
      setError('请填写名称');
      return;
    }

    setSaving(true);
    const payload = { ...form, image_url: imageUrl };

    const { error: dbError } = isEdit
      ? await supabase.from('animals').update(payload).eq('id', animal!.id)
      : await supabase.from('animals').insert(payload);

    setSaving(false);

    if (dbError) {
      setError(`保存失败：${dbError.message}`);
      return;
    }

    router.push('/admin/animals');
    router.refresh();
  };

  return (
    <form className="card space-y-5 p-5" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">名称 *</label>
          <input
            className="input"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="例如：中华穿山甲"
          />
        </div>
        <div>
          <label className="label">别名</label>
          <input
            className="input"
            value={form.alias}
            onChange={(e) => setField('alias', e.target.value)}
            placeholder="例如：鲮鲤"
          />
        </div>

        <div>
          <label className="label">类别 *</label>
          <select
            className="input"
            value={form.category}
            onChange={(e) => setField('category', e.target.value)}
          >
            {ANIMAL_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">保护等级 *</label>
          <select
            className="input"
            value={form.protection_level}
            onChange={(e) => setField('protection_level', e.target.value)}
          >
            {PROTECTION_LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">濒危等级 *</label>
          <select
            className="input"
            value={form.endangered_level}
            onChange={(e) => setField('endangered_level', e.target.value)}
          >
            {ENDANGERED_LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">分布区域</label>
          <input
            className="input"
            value={form.distribution}
            onChange={(e) => setField('distribution', e.target.value)}
            placeholder="例如：四川、陕西、甘肃山地竹林"
          />
        </div>
      </div>

      <div>
        <label className="label">一句话简介（列表卡片展示）</label>
        <input
          className="input"
          value={form.summary}
          onChange={(e) => setField('summary', e.target.value)}
          placeholder="不超过 50 字，用于图鉴列表卡片"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label">生活习性</label>
          <textarea
            className="input min-h-[110px]"
            value={form.habits}
            onChange={(e) => setField('habits', e.target.value)}
            placeholder="食性、活动规律、繁殖特点等"
          />
        </div>
        <div>
          <label className="label">生存威胁</label>
          <textarea
            className="input min-h-[110px]"
            value={form.threats}
            onChange={(e) => setField('threats', e.target.value)}
            placeholder="栖息地丧失、非法捕猎等"
          />
        </div>
        <div>
          <label className="label">保护措施</label>
          <textarea
            className="input min-h-[110px]"
            value={form.measures}
            onChange={(e) => setField('measures', e.target.value)}
            placeholder="保护区建设、法律保护等"
          />
        </div>
      </div>

      <ImageUpload folder="animals" value={imageUrl} onChange={setImageUrl} />

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="flex gap-3">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? '保存中…' : isEdit ? '保存修改' : '新增动物'}
        </button>
        <button type="button" className="btn-ghost" onClick={() => router.back()}>
          取消
        </button>
      </div>
    </form>
  );
}
