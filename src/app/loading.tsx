export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-4 px-4 py-16" aria-busy="true" aria-label="Loading">
      <div className="h-10 w-1/3 rounded bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-48 rounded-xl bg-slate-200" />)}
      </div>
    </div>
  );
}
