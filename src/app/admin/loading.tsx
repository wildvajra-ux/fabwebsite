export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
        <div className="space-y-2">
          <div className="h-3 w-36 rounded bg-zinc-200" />
          <div className="h-7 w-64 rounded-lg bg-zinc-200" />
        </div>
        <div className="h-9 w-32 rounded-xl bg-zinc-200" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-20 rounded-2xl border border-zinc-200 bg-white p-4"
          >
            <div className="h-3 w-20 rounded bg-zinc-200" />
            <div className="mt-2 h-6 w-12 rounded bg-zinc-200" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-2xl border border-zinc-200 bg-white p-4"
          />
        ))}
      </div>
    </div>
  );
}
