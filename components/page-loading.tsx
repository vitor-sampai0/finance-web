export function PageLoading() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="h-28 animate-pulse rounded-3xl border border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-slate-900/80" />
      ))}
    </div>
  );
}
