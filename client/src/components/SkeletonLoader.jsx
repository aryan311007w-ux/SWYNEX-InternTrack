export default function SkeletonLoader({ variant = 'cards', count = 4 }) {
  if (variant === 'detail') {
    return (
      <div className="animate-pulse space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="h-7 w-2/3 rounded-md bg-slate-200" />
        <div className="h-4 w-1/3 rounded-md bg-slate-100" />
        <div className="flex gap-2">
          <div className="h-6 w-20 rounded-md bg-slate-100" />
          <div className="h-6 w-24 rounded-md bg-slate-100" />
        </div>
        <div className="space-y-2 pt-2">
          <div className="h-4 w-full rounded bg-slate-100" />
          <div className="h-4 w-5/6 rounded bg-slate-100" />
          <div className="h-4 w-3/4 rounded bg-slate-100" />
        </div>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="animate-pulse divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="space-y-2">
              <div className="h-4 w-44 rounded bg-slate-200" />
              <div className="h-3 w-32 rounded bg-slate-100" />
            </div>
            <div className="h-6 w-20 rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="h-5 w-44 rounded bg-slate-200" />
              <div className="h-4 w-32 rounded bg-slate-100" />
            </div>
            <div className="h-5 w-14 rounded-full bg-slate-100" />
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-3.5 w-full rounded bg-slate-100" />
            <div className="h-3.5 w-4/5 rounded bg-slate-100" />
          </div>
          <div className="mt-4 flex gap-2">
            <div className="h-5 w-16 rounded bg-slate-100" />
            <div className="h-5 w-16 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
