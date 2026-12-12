function LoadingSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-label="Loading repository analysis"
      aria-busy="true"
    >
      {/* Repository banner skeleton */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row">
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-2">
              <div className="cp-skeleton h-4 w-32 rounded" />
              <div className="cp-skeleton h-5 w-16 rounded-full" />
            </div>
            <div className="cp-skeleton h-7 w-64 rounded" />
            <div className="cp-skeleton h-4 w-full max-w-xl rounded" />
          </div>
          <div className="flex gap-2">
            <div className="cp-skeleton h-9 w-32 rounded-lg" />
            <div className="cp-skeleton h-9 w-28 rounded-lg" />
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="cp-skeleton h-3 w-20 rounded" />
              <div className="cp-skeleton h-4 w-24 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* KPI cards skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <div className="cp-skeleton h-7 w-7 rounded-lg" />
              <div className="cp-skeleton h-3 w-20 rounded" />
            </div>
            <div className="cp-skeleton mt-4 h-7 w-24 rounded" />
            <div className="cp-skeleton mt-2 h-3 w-28 rounded" />
          </div>
        ))}
      </div>

      {/* Module cards skeleton */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="cp-skeleton h-9 w-9 rounded-lg" />
                <div className="cp-skeleton h-4 w-32 rounded" />
              </div>
              <div className="cp-skeleton h-5 w-20 rounded-full" />
            </div>
            <div className="cp-skeleton mt-4 h-7 w-28 rounded" />
            <div className="cp-skeleton mt-2 h-3 w-full rounded" />
            <div className="cp-skeleton mt-4 h-4 w-36 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default LoadingSkeleton;
