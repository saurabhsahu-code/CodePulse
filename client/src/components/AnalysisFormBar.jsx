const EXAMPLE_REPOS = [
  { label: "expressjs/express", url: "https://github.com/expressjs/express" },
  { label: "pallets/flask", url: "https://github.com/pallets/flask" },
  { label: "facebook/react", url: "https://github.com/facebook/react" },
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
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Analyze a Public GitHub Repository
          </h2>
          {!compact && (
            <p className="mt-1 text-sm text-slate-500">
              Enter a public GitHub repository URL to inspect metadata, health
              indicators, 90-day activity, source metrics, comment metrics, and
              statistical file-size anomalies.
            </p>
          )}
        </div>

        {hasAnalysis && !loading && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Clear Results
          </button>
        )}
      </div>

      <form
        onSubmit={handleFormSubmit}
        noValidate
        className="mt-4 flex flex-col gap-3 sm:flex-row"
      >
        <label htmlFor="repository-url-input" className="sr-only">
          GitHub Repository URL
        </label>
        <input
          id="repository-url-input"
          type="url"
          value={repositoryUrl}
          onChange={(event) => onRepositoryUrlChange(event.target.value)}
          placeholder="https://github.com/owner/repository"
          disabled={loading}
          autoComplete="url"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 disabled:text-slate-500"
        />

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
          >
            {loading
              ? "Analyzing..."
              : hasAnalysis
                ? "Re-Analyze"
                : "Analyze Repository"}
          </button>

          {loading && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {!compact && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Quick fill URL:</span>
          {EXAMPLE_REPOS.map((repo) => (
            <button
              key={repo.url}
              type="button"
              disabled={loading}
              onClick={() => onRepositoryUrlChange(repo.url)}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
            >
              {repo.label}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800"
        >
          <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          <span>
            Fetching repository metadata, recursive file tree, recent commits,
            and bounded source/comment metrics from GitHub...
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}
    </section>
  );
}

export default AnalysisFormBar;
