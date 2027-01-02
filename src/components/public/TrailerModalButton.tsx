'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

function extractYouTubeId(url?: string | null): string | null {
  if (!url) return null;
  const match = url
    .trim()
    .match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
  return match ? match[1] : null;
}

export function TrailerModalButton({
  youtubeUrl,
  title,
  posterUrl,
  variant = 'button',
}: {
  youtubeUrl?: string | null;
  title: string;
  posterUrl?: string | null;
  variant?: 'button' | 'card' | 'pill';
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const videoId = extractYouTubeId(youtubeUrl);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!youtubeUrl) return null;

  const embedSrc = videoId
    ? ['https://youtube.com', 'embed', videoId].join('/') +
      '?autoplay=1&rel=0'
    : null;

  const thumbUrl = videoId
    ? 'https://i.' + ['ytimg.com', 'vi', videoId, 'hqdefault.jpg'].join('/')
    : posterUrl;

  const modalContent =
    isOpen && embedSrc ? (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title + ' Official Trailer'}
        onClick={() => setIsOpen(false)}
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#1A0F0A] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <p className="truncate font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wide text-white sm:text-base">
              {title} — Official Trailer
            </p>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg bg-white/10 px-3 py-1 text-xs font-bold text-white transition hover:bg-white/20"
            >
              Close ✕
            </button>
          </div>

          <div className="relative aspect-video w-full bg-black">
            <iframe
              src={embedSrc}
              title={title + ' Official Trailer'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>

          <div className="flex items-center justify-between bg-[#2C1A12] px-4 py-2.5 text-xs text-amber-100/80">
            <span>Video unavailable if uploader disabled embedding?</span>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-amber-300 hover:underline"
            >
              Open in YouTube &rarr;
            </a>
          </div>
        </div>
      </div>
    ) : null;

  return (
    <>
      {variant === 'pill' ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (embedSrc) {
              setIsOpen(true);
            } else {
              window.open(youtubeUrl, '_blank');
            }
          }}
          aria-label={'Watch ' + title + ' trailer'}
          className="inline-flex items-center gap-1 rounded-full bg-[#D97706] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-md transition hover:scale-105 hover:bg-[#B45309] sm:px-3 sm:py-1 sm:text-[11px]"
        >
          <span>▶ Trailer</span>
        </button>
      ) : variant === 'card' ? (

        <button
          type="button"
          onClick={() =>
            embedSrc ? setIsOpen(true) : window.open(youtubeUrl, '_blank')
          }
          className="group relative aspect-video w-full overflow-hidden rounded-xl border border-white/15 bg-[#1A0F0A] text-left shadow-md"
        >
          {thumbUrl && (
            <img
              src={thumbUrl}
              alt={title + ' Official Trailer'}
              onError={(e) => {
                if (posterUrl && e.currentTarget.src !== posterUrl) {
                  e.currentTarget.src = posterUrl;
                }
              }}
              className="h-full w-full object-cover opacity-85 transition duration-300 group-hover:scale-105 group-hover:opacity-100"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D97706] text-white shadow-lg transition group-hover:scale-110 group-hover:bg-[#B45309]">
              <svg className="ml-0.5 h-5 w-5 fill-current" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span className="mt-2 rounded-full bg-black/65 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
              Play Trailer
            </span>
          </div>
        </button>
      ) : embedSrc ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#D97706] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#B45309] sm:text-sm"
        >
          <span>▶ Watch Trailer</span>
        </button>
      ) : (
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-[#D97706] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#B45309] sm:text-sm"
        >
          <span>▶ Watch on YouTube</span>
        </a>
      )}

      {mounted && modalContent ? createPortal(modalContent, document.body) : null}
    </>
  );
}
