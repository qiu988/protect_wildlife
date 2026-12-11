'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Animal, NewsItem } from '@/lib/types';
import { answer, welcomeAnswer, type AssistantAnswer } from '@/lib/assistant';

// 站内科普助手：问答数据来自「动物图鉴 + 资讯」两张表，回答由 lib/assistant.ts 组织
// variant="compact" 用于首页卡片，variant="full" 用于独立的对话页面

type Msg = {
  id: number;
  role: 'user' | 'bot';
  content: AssistantAnswer | string;
};

const FALLBACK_CHIPS = [
  '中华穿山甲是什么动物？',
  '遇到受伤的野生动物怎么办？',
  '国家一级和国家二级有什么区别？',
];

export default function AssistantPanel({
  variant = 'compact',
}: {
  variant?: 'compact' | 'full';
}) {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [ready, setReady] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const idRef = useRef(0);

  // 拉一次知识库（图鉴 + 已发布资讯），后续问答都在本地匹配
  useEffect(() => {
    let alive = true;
    (async () => {
      const [animalRes, newsRes] = await Promise.all([
        supabase.from('animals').select('*').order('created_at', { ascending: true }),
        supabase
          .from('news')
          .select('*')
          .eq('status', 'published')
          .order('published_at', { ascending: false }),
      ]);
      if (!alive) return;
      setAnimals((animalRes.data ?? []) as Animal[]);
      setNews((newsRes.data ?? []) as NewsItem[]);
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // 开场白
  useEffect(() => {
    if (!ready || msgs.length > 0) return;
    setMsgs([{ id: idRef.current++, role: 'bot', content: welcomeAnswer() }]);
  }, [ready, animals, news, msgs.length]);

  const scrollToBottom = useCallback(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q || thinking) return;
    setInput('');
    setMsgs((prev) => [...prev, { id: idRef.current++, role: 'user', content: q }]);
    setThinking(true);
    // 轻微延迟，让"思考中"有一个可感知的过程
    window.setTimeout(() => {
      const result = answer(q, animals, news);
      setMsgs((prev) => [...prev, { id: idRef.current++, role: 'bot', content: result }]);
      setThinking(false);
      window.setTimeout(scrollToBottom, 60);
    }, 480);
  };

  useEffect(() => {
    scrollToBottom();
  }, [msgs, scrollToBottom]);

  const lastBot = [...msgs].reverse().find((m) => m.role === 'bot');
  const chips = (lastBot && typeof lastBot.content !== 'string' && lastBot.content.chips) || FALLBACK_CHIPS;

  const isFull = variant === 'full';

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white ${
        isFull ? 'h-[70vh] min-h-[520px] shadow-sm' : ''
      }`}
    >
      {/* 头部 */}
      <div className="flex items-center gap-3 border-b border-stone-100 px-5 py-3.5">
        <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-forest-600 to-emerald-500 text-sm font-black text-white">
          问
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold text-stone-900">科普小助手</p>
            <span className="rounded-full bg-forest-50 px-2 py-0.5 text-[10px] font-medium text-forest-700">
              站内知识库
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-stone-400">
            用图鉴与资讯回答物种、救助、举报类问题
          </p>
        </div>
        {!isFull && (
          <Link
            href="/assistant"
            className="shrink-0 rounded-full border border-stone-200 px-3 py-1.5 text-[11px] text-stone-600 transition hover:border-forest-500/40 hover:text-forest-700"
          >
            完整对话 →
          </Link>
        )}
      </div>

      {/* 对话区 */}
      <div
        ref={listRef}
        className={`flex-1 space-y-4 overflow-y-auto bg-stone-50/60 px-4 py-4 ${
          isFull ? '' : 'max-h-[280px] min-h-[170px]'
        }`}
      >
        {msgs.map((msg) =>
          msg.role === 'user' ? (
            <div key={msg.id} className="flex justify-end">
              <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-forest-600 px-3.5 py-2 text-xs leading-relaxed text-white">
                {msg.content as string}
              </p>
            </div>
          ) : (
            <BotBubble key={msg.id} content={msg.content as AssistantAnswer} />
          ),
        )}

        {thinking && (
          <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-white px-3.5 py-3 w-fit shadow-sm ring-1 ring-stone-100">
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-300"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
        )}
      </div>

      {/* 快捷问题 */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-stone-100 px-4 py-2.5">
        {chips.slice(0, 4).map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => ask(chip)}
            className="shrink-0 rounded-full bg-stone-100 px-3 py-1.5 text-[11px] text-stone-600 transition hover:bg-forest-50 hover:text-forest-700"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* 输入框 */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex items-center gap-2 border-t border-stone-100 px-4 py-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="问点动物知识，例如：朱鹮为什么濒危？"
          className="min-w-0 flex-1 rounded-full bg-stone-100 px-4 py-2.5 text-xs text-stone-700 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-forest-500/30"
        />
        <button
          type="submit"
          disabled={!input.trim() || thinking}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest-600 text-white transition disabled:bg-stone-300"
          aria-label="发送"
        >
          ↑
        </button>
      </form>
    </div>
  );
}

function BotBubble({ content }: { content: AssistantAnswer }) {
  return (
    <div className="max-w-[92%] rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-xs leading-relaxed text-stone-700 shadow-sm ring-1 ring-stone-100">
      <p className="whitespace-pre-line">{content.text}</p>

      {content.bullets && content.bullets.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {content.bullets.map((line) => (
            <li key={line} className="flex gap-1.5 text-stone-600">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-forest-500" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      )}

      {content.refs && content.refs.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {content.refs.map((ref) => (
            <Link
              key={ref.href + ref.label}
              href={ref.href}
              className="rounded-full border border-forest-100 bg-forest-50 px-2.5 py-1 text-[11px] font-medium text-forest-700 transition hover:bg-forest-100"
            >
              {ref.label} ↗
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
