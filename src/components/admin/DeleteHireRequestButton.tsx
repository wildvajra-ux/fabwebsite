'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { deleteHireRequestAction } from '@/app/admin/hire-requests/actions';

export function DeleteHireRequestButton({
  requestId,
  clientName,
}: {
  requestId: string;
  clientName: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm(`Delete hire request from ${clientName}? This cannot be undone.`)) {
      return;
    }

    startTransition(async () => {
      const res = await deleteHireRequestAction(requestId);
      if (res?.error) {
        alert(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleDelete}
      className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
    >
      {isPending ? 'Deleting...' : 'Delete'}
    </button>
  );
}
