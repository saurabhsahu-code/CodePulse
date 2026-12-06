function Header({
  title,
  subtitle,
  backendStatus,
  backendError,
  onRetryHealth,
  onOpenMobileMenu,
  analyzedRepoName,
  onReanalyze,
  loading,
}) {
  const isConnected = backendStatus === "CodePulse API is running";
  const isChecking = backendStatus === "Checking...";

  return (
    <header className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="mt-0.5 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 lg:hidden"
        >
          ☰
        </button>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {title || "CodePulse Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {subtitle || "Monitor repository health, source metrics, and explainable anomalies."}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
        {analyzedRepoName && (
          <div className="flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-800">
            <span>Repo: {analyzedRepoName}</span>
            {onReanalyze && (
              <button
                type="button"
                onClick={onReanalyze}
                disabled={loading}
                title="Re-run analysis for current repository"
                className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
              >
                {loading ? "..." : "↻ Refresh"}
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isConnected
                ? "bg-emerald-500"
                : isChecking
                  ? "bg-amber-400"
                  : "bg-red-500"
            }`}
            aria-hidden="true"
          />

          <span className="text-xs font-medium text-slate-700">
            {backendError ? "Backend unavailable" : backendStatus}
          </span>

          {backendError && onRetryHealth && (
            <button
              type="button"
              onClick={onRetryHealth}
              className="ml-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Retry
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
