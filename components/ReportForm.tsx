'use client';

import { useState } from 'react';
import ImageUpload from './ImageUpload';
import { supabase } from '@/lib/supabase';
import { REPORT_TYPES } from '@/lib/constants';

// 访客上报表单：违规举报 / 野生动物救助求助
export default function ReportForm() {
  const [type, setType] = useState<'violation' | 'rescue'>('violation');
  const [location, setLocation] = useState('');
  const [occurredAt, setOccurredAt] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!location.trim() || !description.trim()) {
      setError('请填写发生地点和情况描述');
      return;
    }

    setSubmitting(true);
    const { error: dbError } = await supabase.from('reports').insert({
      type,
      location: location.trim(),
      // 输入框是本地时间字符串，转成标准 ISO 时间入库
      occurred_at: occurredAt ? new Date(occurredAt).toISOString() : null,
      description: description.trim(),
      contact: contact.trim() || null,
      image_url: imageUrl,
    });
    setSubmitting(false);

    if (dbError) {
      setError(`提交失败：${dbError.message}`);
      return;
    }

    setDone(true);
    setLocation('');
    setOccurredAt('');
    setDescription('');
    setContact('');
    setImageUrl(null);
  };

  if (done) {
    return (
      <div className="card p-8 text-center">
        <div className="text-4xl">✅</div>
        <h3 className="mt-3 text-lg font-semibold text-stone-800">上报已提交</h3>
        <p className="mt-2 text-sm text-stone-600">
          感谢你的参与，工作人员会在核实后跟进处理。
          <br />
          如属紧急救助情况，请同时拨打当地林业主管部门电话。
        </p>
        <button type="button" className="btn-primary mt-6" onClick={() => setDone(false)}>
          再提交一条
        </button>
      </div>
    );
  }

  return (
    <form className="card space-y-5 p-5" onSubmit={handleSubmit}>
      {/* 类型选择 */}
      <div>
        <label className="label">上报类型 *</label>
        <div className="grid gap-3 sm:grid-cols-2">
          {REPORT_TYPES.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setType(option.value)}
              className={`rounded-xl border p-4 text-left transition ${
                type === option.value
                  ? 'border-forest-500 bg-forest-50 ring-2 ring-forest-100'
                  : 'border-stone-200 hover:border-stone-300'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-medium text-stone-800">
                <span className="grid h-5 w-5 place-items-center rounded bg-white text-[11px] font-bold text-stone-600 ring-1 ring-stone-200">
                  {option.value === 'violation' ? '举' : '救'}
                </span>
                {option.label}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-stone-500">{option.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">发生地点 *</label>
          <input
            className="input"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="例如：XX 市 XX 区 XX 湿地公园北门"
          />
        </div>
        <div>
          <label className="label">发生时间</label>
          <input
            type="datetime-local"
            className="input"
            value={occurredAt}
            onChange={(e) => setOccurredAt(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="label">情况描述 *</label>
        <textarea
          className="input min-h-[140px]"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="请描述动物种类、受伤或违规的具体情况、现场是否有人围观等，信息越具体越便于核实"
        />
      </div>

      <div>
        <label className="label">联系方式（可留空匿名上报）</label>
        <input
          className="input"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="手机号 / 微信 / 邮箱，便于工作人员回访"
        />
      </div>

      <ImageUpload folder="reports" value={imageUrl} onChange={setImageUrl} />

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <button type="submit" className="btn-primary w-full sm:w-auto" disabled={submitting}>
        {submitting ? '提交中…' : '提交上报'}
      </button>
    </form>
  );
}
