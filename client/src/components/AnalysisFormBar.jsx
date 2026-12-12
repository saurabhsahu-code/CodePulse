import {
  AnomalyIcon,
  ArrowRightIcon,
  CloseIcon,
  LinkIcon,
  RefreshIcon,
} from "./Icons";

const EXAMPLE_REPOS = [
  {
    label: "expressjs/express",
    tag: "Node.js",
    url: "https://github.com/expressjs/express",
  },
  {
    label: "pallets/flask",
    tag: "Python",
    url: "https://github.com/pallets/flask",
  },
  {
    label: "facebook/react",
    tag: "JS / TS",
    url: "https://github.com/facebook/react",
  },
];

function AnalysisFormBar({
  repositoryUrl,
  onRepositoryUrlChange,
  onSubmit,
  onCancel,
  onClear,
  loading,
  error,
  hasAnalysis,
  compact = false,
}) {
  const handleFormSubmit = (event) => {
    event.preventDefault();
    if (!loading) {
      onSubmit(repositoryUrl);
    }
  };

  return (
    <section
      aria-label="Repository Analysis Form"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            Analyze a Public GitHub Repository
          </h2>
          {!compact && (
            <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
              Enter any public GitHub HTTPS URL to inspect repository structure,
              health indicators, 90-day commit activity, bounded source &amp;
              comment metrics, and statistical file-size outliers.
            </p>
          )}
        </div>

        {hasAnalysis && !loading && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
          >
            <CloseIcon className="h-3.5 w-3.5" />
            <span>Clear Results</span>
          </button>
        )}
      </div>

      <form onSubmit={handleFormSubmit} noValidate className="mt-4">
        <label
          htmlFor="repository-url-input"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
        >
          Public GitHub Repository URL
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
              <LinkIcon className="h-4 w-4" />
            </span>
            <input
              id="repository-url-input"
              type="url"
              value={repositoryUrl}
              onChange={(event) => onRepositoryUrlChange(event.target.value)}
              placeholder="https://github.com/owner/repository"
              disabled={loading}
              autoComplete="url"
              className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
            >
              {loading ? (
                <>
                  <RefreshIcon className="h-4 w-4 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <span>
                    {hasAnalysis ? "Re-Analyze" : "Analyze Repository"}
                  </span>
                  <ArrowRightIcon className="h-4 w-4" />
                </>
              )}
            </button>

            {loading && (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      {!compact && (
        <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
          <span className="font-medium text-slate-500">
            Sample repositories:
          </span>
          {EXAMPLE_REPOS.map((repo) => {
            const isSelected = repositoryUrl.trim() === repo.url;
            return (
              <button
                key={repo.url}
                type="button"
                disabled={loading}
                onClick={() => onRepositoryUrlChange(repo.url)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  isSelected
                    ? "border-blue-300 bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                    : "border-slate-200 bg-slate-50/80 text-slate-700 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700"
                }`}
              >
                <span className="font-semibold">{repo.label}</span>
                <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200/80">
                  {repo.tag}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/90 px-4 py-3.5 text-sm text-blue-900"
        >
          <span className="mt-0.5 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          <div>
            <p className="font-semibold text-blue-900">
              Running repository intelligence pipeline...
            </p>
            <p className="mt-0.5 text-xs text-blue-700">
              Fetching repository metadata, recursive Git file tree, 90-day
              commit history, bounded source &amp; comment blobs, and log-IQR
              statistical thresholds from GitHub.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800"
        >
          <AnomalyIcon className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}
    </section>
  );
}

export default AnalysisFormBar;
