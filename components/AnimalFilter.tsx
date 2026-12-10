'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ANIMAL_CATEGORIES, PROTECTION_LEVELS } from '@/lib/constants';

// 图鉴筛选栏：把筛选条件写进 URL，由服务端组件读取并查询
export default function AnimalFilter() {
  const router = useRouter();
  const params = useSearchParams();
  const [keyword, setKeyword] = useState(params.get('q') ?? '');

  const category = params.get('category') ?? '';
  const level = params.get('level') ?? '';

  const updateQuery = (next: Record<string, string>) => {
    const query = new URLSearchParams(params.toString());
    Object.entries(next).forEach(([key, value]) => {
      if (value) query.set(key, value);
      else query.delete(key);
    });
    router.push(`/animals?${query.toString()}`);
  };

  return (
    <div className="card flex flex-col gap-3 p-4 md:flex-row md:items-end">
      <div className="flex-1">
        <label className="label">搜索名称</label>
        <input
          className="input"
          placeholder="例如：朱鹮 / 大熊猫"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') updateQuery({ q: keyword });
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 md:w-96">
        <div>
          <label className="label">动物类别</label>
          <select
            className="input"
            value={category}
            onChange={(e) => updateQuery({ category: e.target.value })}
          >
            <option value="">全部类别</option>
            {ANIMAL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">保护等级</label>
          <select
            className="input"
            value={level}
            onChange={(e) => updateQuery({ level: e.target.value })}
          >
            <option value="">全部等级</option>
            {PROTECTION_LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-2">
        <button type="button" className="btn-primary" onClick={() => updateQuery({ q: keyword })}>
          筛选
        </button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            setKeyword('');
            router.push('/animals');
          }}
        >
          重置
        </button>
      </div>
    </div>
  );
}
