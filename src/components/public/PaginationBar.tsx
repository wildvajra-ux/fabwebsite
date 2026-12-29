import Link from 'next/link';

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  queryParams?: Record<string, string | undefined>;
}

export function PaginationBar({
  currentPage,
  totalPages,
  basePath,
  queryParams = {},
}: PaginationBarProps) {
  if (totalPages <= 1) return null;

  const buildHref = (page: number) => {
    const params = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, val]) => {
      if (val && val !== 'ALL' && val !== 'All') {
        params.set(key, val);
      }
    });
    if (page > 1) {
      params.set('page', String(page));
    }
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  // Show compact page window around currentPage
  const pages: number[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  return (
    <nav
      aria-label="Pagination"
      className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-white px-4 py-3.5 sm:px-6"
    >
      <p className="text-xs font-semibold text-zinc-500">
        Page <span className="text-[#2C1A12]">{currentPage}</span> of{' '}
        <span className="text-[#2C1A12]">{totalPages}</span>
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        {currentPage > 1 ? (
          <Link
            href={buildHref(currentPage - 1)}
            className="rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3 py-1.5 text-xs font-bold text-[#2C1A12] transition hover:border-[#B45309] hover:bg-[#EEF6FF]"
          >
            ← Prev
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-400">
            ← Prev
          </span>
        )}

        {start > 1 && (
          <>
            <Link
              href={buildHref(1)}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-[#EEF6FF]"
            >
              1
            </Link>
            {start > 2 && <span className="px-1 text-xs text-zinc-400">…</span>}
          </>
        )}

        {pages.map((p) => (
          <Link
            key={p}
            href={buildHref(p)}
            aria-current={p === currentPage ? 'page' : undefined}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              p === currentPage
                ? 'bg-[#2C1A12] text-white shadow-xs'
                : 'border border-zinc-200 text-zinc-700 hover:border-[#B45309] hover:bg-[#EEF6FF]'
            }`}
          >
            {p}
          </Link>
        ))}

        {end < totalPages && (
          <>
            {end < totalPages - 1 && (
              <span className="px-1 text-xs text-zinc-400">…</span>
            )}
            <Link
              href={buildHref(totalPages)}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-[#EEF6FF]"
            >
              {totalPages}
            </Link>
          </>
        )}

        {currentPage < totalPages ? (
          <Link
            href={buildHref(currentPage + 1)}
            className="rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3 py-1.5 text-xs font-bold text-[#2C1A12] transition hover:border-[#B45309] hover:bg-[#EEF6FF]"
          >
            Next →
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-400">
            Next →
          </span>
        )}
      </div>
    </nav>
  );
}
