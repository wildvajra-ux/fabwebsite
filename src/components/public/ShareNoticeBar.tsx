'use client';

import { useState } from 'react';

export function ShareNoticeBar({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const shareText = encodeURIComponent(`${title} — Film Association of Bhutan`);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-y border-zinc-200/80 py-3.5">
      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
        Share Official Notice:
      </span>

      <div className="flex flex-wrap items-center gap-2">
        <a
          href={`https://whatsapp.com{shareText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border border-zinc-200 bg-[#F9FBFC] px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800"
        >
          WhatsApp
        </a>
        <a
          href={`https://facebook.com{encodeURIComponent('https://vercel.app')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border border-zinc-200 bg-[#F9FBFC] px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-800"
        >
          Facebook
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-lg bg-[#2C1A12] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#B45309]"
        >
          {copied ? 'Link Copied ✓' : 'Copy Link'}
        </button>
      </div>
    </div>
  );
}
