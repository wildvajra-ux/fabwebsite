'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export interface SplitHeroSlide {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  image_url: string;
  cta_label: string;
  cta_href: string;
}

const DEFAULT_SLIDES: SplitHeroSlide[] = [
  {
    id: 'default-1',
    title: 'THE VOICE OF BHUTANESE CINEMA',
    subtitle:
      'Preserving our cinematic heritage since 1989 and empowering filmmakers, artists, and technicians across the Kingdom.',
    badge: 'Film Association of Bhutan • Est. 1989',
    image_url: '/hero-1.jpg',
    cta_label: 'Explore BMDB Films',
    cta_href: '/films',
  },
];

const QUICK_SHORTCUTS = [
  { label: 'Now Showing', href: '/theatres' },
  { label: '2026 Releases', href: '/films?era=2025-2026' },
  { label: 'Hire Directors', href: '/professionals?role=Director' },
  { label: 'Hire Actors', href: '/professionals?role=Actor' },
  { label: 'National Film Awards', href: '/awards' },
];

export function ImdbSplitHero({ slides }: { slides: SplitHeroSlide[] }) {
  const items = slides.length > 0 ? slides : DEFAULT_SLIDES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (items.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [items.length, isPaused]);

  const current = items[activeIndex] || items[0];

  return (
    <section
      aria-label="Featured Cinema Showcase"
      className="relative bg-[#2C1A12] pb-14 pt-5 text-white sm:pb-16 sm:pt-7"
    >

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {/* 70 / 30 IMDb-Style Asymmetric Split */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* LEFT: Main Featured Visual Showcase (8 cols) */}
          <div className="relative min-h-[340px] overflow-hidden rounded-2xl border border-white/15 bg-[#1A0F0A] shadow-xl sm:min-h-[440px] lg:col-span-8">
            <Image
              key={current.id}
              src={current.image_url || '/hero-1.jpg'}
              alt={current.title || 'Film Association of Bhutan'}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A0F0A] via-[#1A0F0A]/55 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1A0F0A]/85 via-transparent to-transparent" />

            {/* Slide Content Overlay */}
            <div className="relative z-10 flex h-full min-h-[340px] flex-col justify-end p-5 sm:min-h-[440px] sm:p-8 lg:p-10">
              <div
                key={current.id}
                className="animate-page-enter max-w-2xl space-y-3"
              >
                <span className="inline-block rounded-full border border-amber-400/40 bg-[#2C1A12]/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  {current.badge || 'Film Association of Bhutan'}
                </span>

                <h1 className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {current.title || 'THE VOICE OF BHUTANESE CINEMA'}
                </h1>

                {current.subtitle && (
                  <p className="line-clamp-2 text-xs leading-relaxed text-amber-100/85 sm:line-clamp-3 sm:text-base">
                    {current.subtitle}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={current.cta_href || '/films'}
                    className="rounded-lg bg-[#D97706] px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white shadow-md transition hover:bg-[#B45309] sm:text-sm"
                  >
                    {current.cta_label || 'Explore More'} &rarr;
                  </Link>
                  <Link
                    href="/membership"
                    className="rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 sm:text-sm"
                  >
                    Become a Member
                  </Link>
                </div>
              </div>

              {/* Mobile Slide Dots */}
              {items.length > 1 && (
                <div className="mt-5 flex items-center gap-2 lg:hidden">
                  {items.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={'View slide ' + (idx + 1)}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeIndex
                          ? 'w-7 bg-[#D97706]'
                          : 'w-2 bg-white/40'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: "Up Next" Interactive Auto-Sliding Queue (4 cols, Desktop) */}
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="hidden flex-col justify-between rounded-2xl border border-white/15 bg-[#1F120C] p-4 lg:col-span-4 lg:flex"
          >
            <div>
              <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                <h2 className="border-l-4 border-[#D97706] pl-2.5 font-[family-name:var(--font-oswald)] text-lg font-bold uppercase tracking-wide text-amber-300">
                  Up Next • FAB Highlights
                </h2>
                <div className="flex items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-semibold text-amber-100/60">
                    {activeIndex + 1} / {items.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (prev) => (prev - 1 + items.length) % items.length
                      )
                    }
                    aria-label="Previous highlight"
                    className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-bold text-amber-200 hover:bg-white/15"
                  >
                    &lsaquo;
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev + 1) % items.length)
                    }
                    aria-label="Next highlight"
                    className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-bold text-amber-200 hover:bg-white/15"
                  >
                    &rsaquo;
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {items.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                        isActive
                          ? 'border-[#D97706] bg-[#2C1A12] shadow-xs'
                          : 'border-white/5 bg-white/5 hover:border-white/20 hover:bg-white/10'
                      }`}
                    >
                      <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-black">
                        <Image
                          src={slide.image_url || '/hero-1.jpg'}
                          alt={slide.title || 'Highlight'}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          {slide.badge || 'Featured'}
                        </p>
                        <p className="mt-0.5 line-clamp-1 font-[family-name:var(--font-oswald)] text-sm font-bold uppercase text-white">
                          {slide.title || 'Bhutanese Cinema'}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-amber-100/65">
                          {slide.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <Link
              href="/films"
              className="mt-3 block rounded-lg border border-white/15 bg-white/5 py-2 text-center text-xs font-bold uppercase tracking-wider text-amber-200 transition hover:bg-[#D97706] hover:text-white"
            >
              Browse All BMDB Films &rsaquo;
            </Link>
          </div>
        </div>

                {/* FLOATING QUICK-SCOUT SEARCH & SHORTCUT BAR */}
        <div className="relative z-20 mt-5 rounded-2xl border border-white/15 bg-[#1A0F0A]/95 p-3.5 shadow-lg backdrop-blur-xs sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <form
              method="GET"
              action="/films"
              className="flex flex-1 items-center gap-2"
            >
              <label htmlFor="home-bmdb-search" className="sr-only">
                Search Bhutan Movie Database
              </label>
              <input
                id="home-bmdb-search"
                type="text"
                name="q"
                placeholder="Search Bhutanese films, classics, or titles (1989 – Present)..."
                className="w-full rounded-lg border border-white/20 bg-[#2C1A12] px-3.5 py-2 text-xs text-white placeholder:text-amber-100/50 focus:border-amber-400 focus:outline-none sm:text-sm"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-[#D97706] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-[#B45309] sm:text-sm"
              >
                Search BMDB
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_SHORTCUTS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-amber-100 transition hover:border-amber-400 hover:bg-amber-500/20 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
