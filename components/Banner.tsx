'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

// 首页轮播：图片放在 public/banner/ 目录，换图时替换同名文件或改 image 路径即可
const SLIDES = [
  {
    id: 1,
    image: '/banner/ibis.jpg',
    tag: '认识野生动物',
    title: '每一个物种，\n都是生态链上不可替代的一环',
    desc: '了解身边的野生动物，从记住它们的名字开始。',
    href: '/animals',
    cta: '进入动物图鉴',
  },
  {
    id: 2,
    image: '/banner/panda.jpg',
    tag: '依法保护',
    title: '拒绝非法捕猎与交易，\n发现线索请及时上报',
    desc: '一张照片、一段描述，都可能帮到一个濒危物种。',
    href: '/report',
    cta: '我要举报 / 求助',
  },
  {
    id: 3,
    image: '/banner/beluga.jpg',
    tag: '科学救助',
    title: '遇到受伤野生动物：\n不擅自投喂，不私自饲养',
    desc: '保持距离、避免惊扰，联系专业机构才是最有效的帮助。',
    href: '/news',
    cta: '查看救助指南',
  },
];

const DURATION = 6000;

export default function Banner() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // 自动切换（鼠标悬停时暂停）
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), DURATION);
    return () => clearTimeout(timer);
  }, [index, paused]);

  const go = (i: number) => setIndex(((i % SLIDES.length) + SLIDES.length) % SLIDES.length);

  return (
    <section
      className="relative w-full overflow-hidden bg-stone-950"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[68vh] min-h-[420px] max-h-[600px] w-full">
        {SLIDES.map((slide, i) => {
          const active = i === index;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                active ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            >
              {/* 动物照片：激活时缓慢推近，形成呼吸感 */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.image}
                alt={slide.tag}
                className={`absolute inset-0 h-full w-full object-cover transition-transform ease-out ${
                  active ? 'scale-110 duration-[7000ms]' : 'scale-100 duration-0'
                }`}
                loading={i === 0 ? 'eager' : 'lazy'}
              />

              {/* 遮罩：左深右浅 + 底部压暗，保证文字在任何照片上都清晰 */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/5" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />

              <div className="relative mx-auto flex h-full w-full max-w-6xl flex-col justify-end px-5 pb-20 sm:px-8 sm:pb-24">
                <span className="mb-4 w-fit rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium tracking-wide text-white ring-1 ring-white/25 backdrop-blur">
                  {slide.tag}
                </span>
                <h2 className="max-w-3xl whitespace-pre-line text-2xl font-black leading-[1.2] text-white drop-shadow-lg sm:text-4xl md:text-5xl">
                  {slide.title}
                </h2>
                <p className="mt-4 max-w-xl text-xs leading-relaxed text-white/80 sm:text-sm">
                  {slide.desc}
                </p>
                <Link
                  href={slide.href}
                  className="mt-7 w-fit rounded-full bg-white px-6 py-3 text-xs font-bold text-forest-700 transition hover:bg-forest-50 sm:text-sm"
                >
                  {slide.cta} →
                </Link>
              </div>
            </div>
          );
        })}

        {/* 左右切换 */}
        <button
          type="button"
          aria-label="上一张"
          onClick={() => go(index - 1)}
          className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/25 text-lg text-white backdrop-blur transition hover:bg-black/45 md:grid"
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="下一张"
          onClick={() => go(index + 1)}
          className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/25 text-lg text-white backdrop-blur transition hover:bg-black/45 md:grid"
        >
          ›
        </button>

        {/* 序号 */}
        <div className="absolute bottom-6 right-5 flex items-baseline gap-1 font-mono text-white/70 sm:right-8">
          <span className="text-2xl font-bold text-white">{String(index + 1).padStart(2, '0')}</span>
          <span className="text-xs">/ {String(SLIDES.length).padStart(2, '0')}</span>
        </div>

        {/* 底部指示条 */}
        <div className="absolute bottom-6 left-5 flex items-center gap-2 sm:left-8">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`第 ${i + 1} 张`}
              onClick={() => go(i)}
              className={`h-1 overflow-hidden rounded-full transition-all ${
                i === index ? 'w-12 bg-white/30' : 'w-6 bg-white/25 hover:bg-white/50'
              }`}
            >
              {i === index && (
                <span
                  key={`${index}-${paused}`}
                  className="block h-full bg-emerald-400"
                  style={{
                    animation: paused ? 'none' : `progressBar ${DURATION}ms linear forwards`,
                    width: paused ? '100%' : undefined,
                  }}
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
