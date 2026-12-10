'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

type Props = {
  /** 上传到桶内哪个目录，例如 animals / news / reports */
  folder: 'animals' | 'news' | 'reports';
  value: string | null;
  onChange: (url: string | null) => void;
};

// 图片上传组件：选图 → 上传到 Supabase Storage → 回传公开 URL
export default function ImageUpload({ folder, value, onChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setError(null);

    if (file.size > 5 * 1024 * 1024) {
      setError('图片不能超过 5MB');
      return;
    }

    setUploading(true);
    // 文件名加时间戳，避免同名覆盖
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('animal-images')
      .upload(path, file, { cacheControl: '3600', upsert: false });

    if (uploadError) {
      setError(`上传失败：${uploadError.message}`);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from('animal-images').getPublicUrl(path);
    onChange(data.publicUrl);
    setUploading(false);
  };

  return (
    <div>
      <label className="label">配图</label>

      <div className="flex items-start gap-3">
        <div className="h-24 w-32 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-50">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="预览" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-xs text-stone-400">未选择</div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label className="btn-ghost cursor-pointer">
            {uploading ? '上传中…' : '选择图片'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = '';
              }}
            />
          </label>

          {value && (
            <button type="button" className="text-xs text-red-600" onClick={() => onChange(null)}>
              移除图片
            </button>
          )}

          <p className="text-xs text-stone-400">支持 jpg / png / webp，单张不超过 5MB</p>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
