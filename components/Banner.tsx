'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

// 轮播内容：图片放在 public/banner/ 目录，换图时直接替换同名文件或改 image 路径
const SLIDES = [
  {
    id: 1,
    image: '/banner/beluga.jpg',
    tag: '认识野生动物',
    title: '每一个物种，都是生态链上不可替代的一环',
    desc: '了解身边的野生动物，从认识它们的名字开始。',
    href: '/animals',
    cta: '进入动物图鉴',
  },
  {
    id: 2,
    image: '/banner/panda.jpg',
    tag: '依法保护',
    title: '拒绝非法捕猎与交易，发现线索请及时上报',
    desc: '一张照片、一段描述，都可能帮到一个濒危物种。',
    href: '/report',
    cta: '我要举报 / 求助',
  },
  {
    id: 3,
    image: '/banner/ibis.jpg',
    tag: '科学救助',
    title: '遇到受伤野生动物：不擅自投喂，不私自饲养',
    desc: '保持距离、避免惊扰，联系专业机构是最有效的帮助。',
    href: '/news',
    cta: '查看救助指南',
  },
];

export default function Banner() {
  const [index, setIndex] = useState(0);

  // 每 5 秒自动切换
  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-stone-900">
      <div className="relative h-[340px] sm:h-[380px] md:h-[420px]">
        {SLIDES.map((slide, i) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              i === index ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            {/* 动物照片 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt={slide.tag}
              className="absolute inset-0 h-full w-full object-cover"
              loading={i === 0 ? 'eager' : 'lazy'}
            />

            {/* 压暗遮罩：保证左侧文字在任何照片上都清晰可读 */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10" />

            <div className="relative flex h-full flex-col justify-center px-5 py-8 sm:px-12">
              <span className="mb-3 w-fit rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/30 backdrop-blur-sm">
                {slide.tag}
              </span>
              <h2 className="max-w-3xl text-xl font-bold leading-snug text-white drop-shadow sm:text-3xl md:text-4xl">
                {slide.title}
              </h2>
              <p className="mt-3 line-clamp-2 max-w-xl text-xs text-white/85 sm:text-base">
                {slide.desc}
              </p>
              <Link
                href={slide.href}
                className="mt-6 w-fit rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-forest-700 transition hover:bg-white/90"
              >
                {slide.cta}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* 左右切换 */}
      <button
        type="button"
        aria-label="上一张"
        onClick={() => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length)}
        className="absolute left-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-lg text-white backdrop-blur transition hover:bg-black/50 sm:grid"
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="下一张"
        onClick={() => setIndex((i) => (i + 1) % SLIDES.length)}
        className="absolute right-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-lg text-white backdrop-blur transition hover:bg-black/50 sm:grid"
      >
        ›
      </button>

      {/* 指示点 */}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`第 ${i + 1} 张`}
            onClick={() => setIndex(i)}
            className={`h-2 rounded-full transition-all ${
              i === index ? 'w-6 bg-white' : 'w-2 bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
