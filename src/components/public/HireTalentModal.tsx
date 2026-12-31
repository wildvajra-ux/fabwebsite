'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HireTalentForm } from '@/components/public/HireTalentForm';

export function HireTalentModal({
  professionalId,
  professionalName,
}: {
  professionalId: string;
  professionalName: string;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    if (open) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const modalContent = open ? (
    <div
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl bg-[#2C1A12] shadow-2xl"
      >
        {/* Sticky Top Bar so Close button is always reachable */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#2C1A12]/95 px-5 py-3 backdrop-blur-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Official FAB Booking Desk
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-sm font-bold text-white transition hover:bg-white/30"
          >
            ✕
          </button>
        </div>

        <div className="[&>form]:rounded-none [&>form]:border-0 [&>form]:pt-3 [&>form>div:first-child>span:first-child]:hidden">
          <HireTalentForm
            professionalId={professionalId}
            professionalName={professionalName}
          />
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#D97706]"
      >
        ✉ Contact / Hire Directly
      </button>

      {mounted && modalContent ? createPortal(modalContent, document.body) : null}
    </>
  );
}
