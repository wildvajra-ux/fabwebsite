'use client';

import { useState, useEffect } from 'react';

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
}: {
  youtubeUrl?: string | null;
  title: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const videoId = extractYouTubeId(youtubeUrl);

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
    ? 'https://youtube.com' + videoId + '?autoplay=1&rel=0'
    : null;

  return (
    <>
      {embedSrc ? (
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

      {isOpen && embedSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title + ' Official Trailer'}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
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
      )}
    </>
  );
}
