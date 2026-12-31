'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toggleMemberFeaturedAction } from '@/app/admin/members/actions';

export function FeaturedToggleButton({
  memberId,
  initialFeatured,
}: {
  memberId: string;
  initialFeatured: boolean;
}) {
  const router = useRouter();
  const [featured, setFeatured] = useState(initialFeatured);
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    const next = !featured;
    setFeatured(next);
    startTransition(async () => {
      const res = await toggleMemberFeaturedAction(memberId, next);
      if (res?.error) {
        setFeatured(!next);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleToggle}
      className={`rounded-lg px-3 py-1.5 font-semibold transition disabled:opacity-50 ${
        featured
          ? 'bg-amber-600 text-white shadow-2xs hover:bg-amber-700'
          : 'border border-zinc-300 bg-white text-zinc-700 hover:bg-amber-50 hover:text-amber-900'
      }`}
    >
      {featured ? '★ Featured' : '☆ Feature'}
    </button>
  );
}
