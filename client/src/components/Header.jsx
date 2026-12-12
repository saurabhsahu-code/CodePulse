import { GitBranchIcon, MenuIcon, RefreshIcon } from "./Icons";

const SECTION_LABELS = {
  workspace: "Workspace",
  analysis: "Analysis View",
  reference: "Reference",
};

function Header({
  title,
  subtitle,
  section,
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
    <header className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200/90 pb-5 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 lg:hidden"
        >
          <MenuIcon className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          {section && SECTION_LABELS[section] && (
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-blue-600">
              {SECTION_LABELS[section]}
            </p>
          )}
          <h1 className="truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {title || "CodePulse Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {subtitle ||
              "Monitor repository health, source metrics, and explainable anomalies."}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
        {analyzedRepoName && (
          <div className="flex items-center gap-2 rounded-full border border-blue-200/90 bg-blue-50/90 py-1 pr-1.5 pl-3 text-xs font-semibold text-blue-800 shadow-2xs">
            <GitBranchIcon className="h-3.5 w-3.5 text-blue-600" />
            <span className="max-w-[180px] truncate sm:max-w-[220px]">
              {analyzedRepoName}
            </span>
            {onReanalyze && (
              <button
                type="button"
                onClick={onReanalyze}
                disabled={loading}
                title="Re-run analysis for current repository"
                className="inline-flex items-center gap-1 rounded-full border border-blue-200/80 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshIcon
                  className={`h-3 w-3 ${loading ? "animate-spin" : ""}`}
                />
                <span>{loading ? "Running" : "Refresh"}</span>
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 shadow-2xs">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isConnected
                ? "bg-emerald-500 ring-2 ring-emerald-100"
                : isChecking
                  ? "bg-amber-400 ring-2 ring-amber-100"
                  : "bg-red-500 ring-2 ring-red-100"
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
              className="ml-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100"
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
