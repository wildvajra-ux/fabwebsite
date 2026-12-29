'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export interface HeroSlide {
  id: string;
  title: string;
  subtitle?: string | null;
  badge?: string | null;
  badge_label?: string | null;
  image_url: string;
  cta_label?: string | null;
  cta_href?: string | null;
}


const DEFAULT_LOCAL_SLIDES: HeroSlide[] = [
  {
    id: 'local-1',
    badge: 'འབྲུག་གློག་བརྙན་ཚོགས་པ། • Official Portal',
    title: 'Celebrating Bhutanese Cinema & Storytelling',
    subtitle:
      'Preserving our cinematic heritage since 1989 and empowering filmmakers, artists, and technicians across the Kingdom.',
    image_url: '/hero-1.jpg',
    cta_label: 'Explore Now Showing',
    cta_href: '#now-showing',
  },
  {
    id: 'local-2',
    badge: 'Bhutan Movie Database (BMDB)',
    title: 'Discover Films Across Generations',
    subtitle:
      'Browse feature films, documentaries, and award-winning classics from 1989 to the newest theatrical releases.',
    image_url: '/hero-2.jpg',
    cta_label: 'Browse Bhutan Films',
    cta_href: '/films',
  },
  {
    id: 'local-3',
    badge: 'Verified Talent Directory',
    title: 'Hire Bhutanese Film Professionals',
    subtitle:
      'Connect directly with certified directors, cinematographers, actors, editors, and production crews for film, corporate, and commercial projects.',
    image_url: '/hero-3.jpg',
    cta_label: 'Find Professionals',
    cta_href: '/professionals',
  },
  {
    id: 'local-4',
    badge: 'National Order of Merit (Gold)',
    title: 'Honoring Excellence in Visual Arts',
    subtitle:
      'Dedicated to advancing Bhutan’s creative economy, international film festivals, and cultural preservation.',
    image_url: '/hero-4.jpg',
    cta_label: 'About the Association',
    cta_href: '/about',
  },
];

export function KenBurnsHero({ slides }: { slides?: HeroSlide[] }) {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_LOCAL_SLIDES;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % activeSlides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [paused, activeSlides.length]);

  const slide = activeSlides[current];

  return (
    <section
      aria-label="Featured Cinema Showcase"
      className="relative flex min-h-[500px] w-full items-end overflow-hidden bg-[#2C1A12] pt-24 sm:min-h-[580px] lg:min-h-[640px]"
    >
      {/* Background Image with Hardware-Accelerated Ken Burns */}
      <div key={slide.id} className="absolute inset-0">
        <Image
          src={slide.image_url}
          alt={slide.title}
          fill
          priority={current === 0}
          sizes="100vw"
          className={`object-cover object-center ${paused ? '' : 'animate-ken-burns'}`}
        />
        {/* Clean Espresso Gradient Scrim for Guaranteed Text Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#2C1A12] via-[#2C1A12]/55 to-black/25" />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col justify-end px-4 pb-12 sm:px-8 sm:pb-16 lg:px-12">
        <div key={`text-${slide.id}`} className="animate-page-enter max-w-4xl space-y-3 sm:space-y-4">

          {(slide.badge_label || slide.badge) && (
            <span className="inline-block rounded-full border border-amber-400/40 bg-[#2C1A12]/80 px-3.5 py-1 text-xs font-semibold tracking-wide text-amber-300 backdrop-blur-xs">
              {slide.badge_label || slide.badge}
            </span>
          )}


          <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            {slide.title}
          </h1>

          {slide.subtitle && (
            <p className="line-clamp-3 max-w-2xl text-sm leading-relaxed text-amber-50/90 sm:text-base lg:text-lg">
              {slide.subtitle}
            </p>
          )}

          {slide.cta_label && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {slide.cta_href ? (
                <Link
                  href={slide.cta_href}
                  className="rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#D97706]"
                >
                  {slide.cta_label}
                </Link>
              ) : (
                <span className="inline-block rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-bold text-white shadow-md">
                  {slide.cta_label}
                </span>
              )}
            </div>
          )}

        </div>

        {/* Slide Dots + Accessibility Pause Control */}
        <div className="mt-8 flex items-center justify-between border-t border-white/15 pt-4">
          <div className="flex items-center gap-2">
            {activeSlides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`View slide ${idx + 1}: ${s.title}`}
                onClick={() => setCurrent(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === current
                    ? 'w-8 bg-amber-400'
                    : 'w-2 bg-white/40 hover:bg-white/75'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPaused(!paused)}
            className="rounded-md border border-white/20 bg-black/30 px-2.5 py-1 text-[11px] font-medium text-amber-100/80 hover:bg-black/50"
          >
            {paused ? 'Resume Motion' : 'Pause Motion'}
          </button>
        </div>
      </div>
    </section>
  );
}
