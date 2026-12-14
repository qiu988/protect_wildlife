'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// 横向物种卡：自动缓慢滚动 + 无缝循环，可悬停暂停、按住滑动条拖动、点轨道跳转
// 实现说明：卡片渲染两份，滚过第一份宽度时把 scrollLeft 减去一份宽度，视觉上就是无缝循环

type Item = {
  name: string;
  alias: string;
  image: string;
  level: string;
  risk: string;
};

export default function SpeciesRail({ items }: { items: Item[] }) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [ratio, setRatio] = useState(1); // 滑块占轨道比例
  const [progress, setProgress] = useState(0); // 滑块位置 0~1
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(true);

  const paused = hovered || dragging || !inView;

  // 一份卡片的滚动宽度（总宽的一半）
  const halfWidth = (el: HTMLDivElement) => {
    const half = el.scrollWidth / 2;
    return half > el.clientWidth ? half : el.scrollWidth;
  };

  const sync = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const half = halfWidth(el);
    const scrollable = half - el.clientWidth;
    const nextRatio = half > 0 ? Math.min(1, el.clientWidth / half) : 1;
    const nextProgress = scrollable > 0 ? (el.scrollLeft % half) / scrollable : 0;
    setRatio((v) => (Math.abs(v - nextRatio) < 0.002 ? v : nextRatio));
    setProgress((v) => (Math.abs(v - nextProgress) < 0.002 ? v : nextProgress));
  }, []);

  // 监听滚动与尺寸变化，同步滑动条
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    sync();
    el.addEventListener('scroll', sync, { passive: true });

    const observer = new ResizeObserver(sync);
    observer.observe(el);
    Array.from(el.children).forEach((child) => observer.observe(child));

    return () => {
      el.removeEventListener('scroll', sync);
      observer.disconnect();
    };
  }, [sync]);

  // 滚出视口就停，别白白跑动画
  useEffect(() => {
    const el = railRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => setInView(entries[0]?.isIntersecting ?? true), {
      threshold: 0.15,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 自动滚动：定时步进（每帧加不到 1px 会被浏览器取整吃掉，所以按固定步长走）
  // 到头就把 scrollLeft 减去一份宽度，视觉上是无缝循环
  useEffect(() => {
    const el = railRef.current;
    if (!el || paused) return;

    const timer = window.setInterval(() => {
      const half = halfWidth(el);
      if (half <= el.clientWidth) return;
      let next = el.scrollLeft + 1;
      if (next >= half) next -= half;
      el.scrollLeft = next;
    }, 20); // 1px / 20ms ≈ 50px/s

    return () => window.clearInterval(timer);
  }, [paused]);

  const scrollToProgress = (value: number) => {
    const el = railRef.current;
    if (!el) return;
    const half = halfWidth(el);
    const target = Math.max(0, Math.min(1, value)) * (half - el.clientWidth);
    // 落在当前这一份里，避免一次跳到第二份
    const base = Math.floor(el.scrollLeft / half) * half;
    // 直接赋值：平滑滚动的动画会被自动滚动的定时器打断，导致跳转失败
    el.scrollLeft = base + target;
  };

  const nudge = (direction: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const half = halfWidth(el);
    const step = Math.min(340, el.clientWidth * 0.8);
    const base = Math.floor(el.scrollLeft / half) * half;
    el.scrollLeft = base + (el.scrollLeft % half) + direction * step;
  };

  // 按住滑块拖动
  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = railRef.current;
    const track = trackRef.current;
    if (!el || !track) return;

    const rect = track.getBoundingClientRect();
    const thumbWidth = rect.width * ratio;
    const startX = event.clientX;
    const startScroll = el.scrollLeft;
    const travel = Math.max(1, rect.width - thumbWidth);
    const range = halfWidth(el) - el.clientWidth;

    setDragging(true);

    const move = (e: PointerEvent) => {
      el.scrollLeft = startScroll + ((e.clientX - startX) / travel) * range;
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  // 点击轨道空白处跳转（点在滑块上由拖动处理）
  const handleTrackClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).dataset.thumb === 'true') return;
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const clickAt = (event.clientX - rect.left) / rect.width;
    scrollToProgress((clickAt - ratio / 2) / Math.max(0.0001, 1 - ratio));
  };

  const current = Math.min(items.length, Math.round(progress * (items.length - 1)) + 1);

  return (
    <div className="mt-10">
      {/* 卡片轨道：渲染两份首尾相接，实现无缝循环 */}
      <div
        ref={railRef}
        id="species-rail"
        className="no-scrollbar flex gap-4 overflow-x-auto pr-5 pb-6 sm:pr-8"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onPointerDown={() => setHovered(true)}
        onPointerUp={() => setHovered(false)}
        style={{
          paddingLeft: 'max(1.25rem, calc((100vw - 72rem) / 2 + 1.25rem))',
          scrollPaddingLeft: 'max(1.25rem, calc((100vw - 72rem) / 2 + 1.25rem))',
        }}
      >
        {[...items, ...items].map((item, i) => (
          <article
            key={`${item.name}-${i}`}
            aria-hidden={i >= items.length}
            className="reveal group relative w-[74%] shrink-0 overflow-hidden rounded-2xl bg-stone-900 ring-1 ring-white/10 sm:w-[300px]"
            style={{ ['--reveal-delay' as string]: `${(i % items.length) * 70}ms` }}
          >
            <div className="relative h-[300px] sm:h-[340px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
              <span className="absolute left-4 top-4 rounded-full bg-red-500/90 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white">
                {item.risk}
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[11px] tracking-wide text-emerald-300/90">{item.level}</p>
                <h3 className="mt-1 text-lg font-bold text-white">{item.name}</h3>
                <p className="mt-0.5 text-[11px] text-white/55">{item.alias}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* 滑动条 */}
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="上一个"
            onClick={() => nudge(-1)}
            className="hidden h-7 w-7 shrink-0 place-items-center rounded-full border border-white/15 text-xs text-white/60 transition hover:border-white/40 hover:text-white sm:grid"
          >
            ‹
          </button>

          <div
            ref={trackRef}
            onClick={handleTrackClick}
            className="group relative flex h-6 flex-1 cursor-pointer items-center"
            role="scrollbar"
            aria-controls="species-rail"
            aria-valuemin={1}
            aria-valuemax={items.length}
            aria-valuenow={current}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') nudge(1);
              if (e.key === 'ArrowLeft') nudge(-1);
            }}
          >
            <div className="h-[3px] w-full rounded-full bg-white/10" />
            <div
              data-thumb="true"
              onPointerDown={startDrag}
              className={`absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-emerald-400 transition-[height,background-color] ${
                dragging ? 'h-[7px] bg-emerald-300' : 'group-hover:h-[6px] group-hover:bg-emerald-300'
              }`}
              style={{
                width: `${ratio * 100}%`,
                left: `${(1 - ratio) * progress * 100}%`,
                cursor: dragging ? 'grabbing' : 'grab',
              }}
            />
          </div>

          <button
            type="button"
            aria-label="下一个"
            onClick={() => nudge(1)}
            className="hidden h-7 w-7 shrink-0 place-items-center rounded-full border border-white/15 text-xs text-white/60 transition hover:border-white/40 hover:text-white sm:grid"
          >
            ›
          </button>

          <span className="shrink-0 font-mono text-[11px] tabular-nums text-white/45">
            {String(current).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
        </div>

        <p className="mt-2 text-[11px] text-stone-500">
          {paused ? '已暂停 · 移开鼠标继续自动浏览' : '自动浏览中 · 悬停暂停，也可拖动滑动条'}
        </p>
      </div>
    </div>
  );
}