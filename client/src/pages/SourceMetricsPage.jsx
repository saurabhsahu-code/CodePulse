import { useState } from "react";
import EmptyAnalysisState from "../components/EmptyAnalysisState";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import { formatBytes, formatNumber, formatPercent } from "../utils/formatters";

function SourceMetricsPage({ analysis, onNavigate }) {
  const [activeTab, setActiveTab] = useState("languages");
  const [fileFilter, setFileFilter] = useState("");

  if (!analysis) {
    return (
      <EmptyAnalysisState
        title="Source Code Metrics Unavailable"
        description="Analyze a public GitHub repository first to inspect physical lines of code, blank lines, bounded file collection limits, and per-language breakdowns."
        onNavigateDashboard={() => onNavigate("/")}
      />
    );
  }

  const metrics = analysis.metrics;

  if (!metrics) {
    return (
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        Source-code metrics were not returned by the analysis response.
      </section>
    );
  }

  const { summary, fileCounts, languages = {}, skippedFiles = [], failedFiles = [], limits } = metrics;

  const languageEntries = Object.entries(languages)
    .map(([language, data]) => ({ language, ...data }))
    .sort((a, b) => b.totalLines - a.totalLines);

  const normalizedFilter = fileFilter.trim().toLowerCase();
  const filteredSkipped = skippedFiles.filter((file) =>
    !normalizedFilter ||
    file.path?.toLowerCase().includes(normalizedFilter) ||
    file.reason?.toLowerCase().includes(normalizedFilter)
  );
  const filteredFailed = failedFiles.filter((file) =>
    !normalizedFilter ||
    file.path?.toLowerCase().includes(normalizedFilter) ||
    file.reason?.toLowerCase().includes(normalizedFilter)
  );

  return (
    <div className="space-y-6">
      {/* Completeness Status Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Collection Completeness
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {metrics.explanation}
            </p>
          </div>
          <StatusBadge status={metrics.status} />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Eligible Source Files</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {formatNumber(fileCounts?.eligibleSourceFiles)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Analyzed</p>
            <p className="mt-1 text-lg font-bold text-emerald-700">
              {formatNumber(fileCounts?.analyzed)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Skipped</p>
            <p className="mt-1 text-lg font-bold text-amber-700">
              {formatNumber(fileCounts?.skipped)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Failed</p>
            <p className="mt-1 text-lg font-bold text-red-700">
              {formatNumber(fileCounts?.failed)}
            </p>
          </div>
        </div>
      </section>

      {/* Summary KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Physical Lines"
          value={formatNumber(summary?.totalLines)}
          helper="Across all analyzed source files"
        />
        <MetricCard
          label="Non-Blank Lines"
          value={formatNumber(summary?.nonBlankLines)}
          helper="Lines containing non-whitespace characters"
        />
        <MetricCard
          label="Blank Lines"
          value={formatNumber(summary?.blankLines)}
          helper="Whitespace-only physical lines"
        />
        <MetricCard
          label="Blank Line Density"
          value={formatPercent(summary?.blankLinePercentage)}
          helper="Blank lines / total physical lines"
        />
      </section>

      {/* Safety Limits Applied */}
      {limits && (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900">
            Bounded Collection Limits
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-4 text-xs sm:grid-cols-5">
            <div>
              <span className="text-slate-500">Max Files Analyzed</span>
              <p className="mt-1 font-semibold text-slate-900">
                {formatNumber(limits.maxFilesAnalyzed)}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Max File Size</span>
              <p className="mt-1 font-semibold text-slate-900">
                {formatBytes(limits.maxFileSizeBytes)}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Concurrency Limit</span>
              <p className="mt-1 font-semibold text-slate-900">
                {formatNumber(limits.concurrencyLimit)}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Per-File Timeout</span>
              <p className="mt-1 font-semibold text-slate-900">
                {formatNumber(limits.perFileTimeoutMs)} ms
              </p>
            </div>
            <div>
              <span className="text-slate-500">Global Timeout</span>
              <p className="mt-1 font-semibold text-slate-900">
                {formatNumber(limits.globalTimeoutMs)} ms
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Tabbed Breakdown */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Source metric views">
            {[
              { id: "languages", label: `Per-Language (${languageEntries.length})` },
              { id: "skipped", label: `Skipped Files (${skippedFiles.length})` },
              { id: "failed", label: `Failed Files (${failedFiles.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab !== "languages" && (
            <input
              type="search"
              value={fileFilter}
              onChange={(e) => setFileFilter(e.target.value)}
              placeholder="Filter by path or reason..."
              aria-label="Filter files by path or reason"
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500 sm:w-64"
            />
          )}
        </div>

        {activeTab === "languages" && (
          <div className="mt-4 overflow-x-auto">
            {languageEntries.length > 0 ? (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                    <th className="py-2.5 pr-4">Language</th>
                    <th className="py-2.5 pr-4 text-right">Files</th>
                    <th className="py-2.5 pr-4 text-right">Total Lines</th>
                    <th className="py-2.5 pr-4 text-right">Non-Blank</th>
                    <th className="py-2.5 text-right">Blank</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {languageEntries.map((row) => (
                    <tr key={row.language}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        {row.language}
                      </td>
                      <td className="py-3 pr-4 text-right text-slate-700">
                        {formatNumber(row.filesAnalyzed)}
                      </td>
                      <td className="py-3 pr-4 text-right font-semibold text-slate-900">
                        {formatNumber(row.totalLines)}
                      </td>
                      <td className="py-3 pr-4 text-right text-slate-700">
                        {formatNumber(row.nonBlankLines)}
                      </td>
                      <td className="py-3 text-right text-slate-600">
                        {formatNumber(row.blankLines)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="py-6 text-center text-sm text-slate-500">
                No source files were analyzed for line metrics.
              </p>
            )}
          </div>
        )}

        {activeTab === "skipped" && (
          <div className="mt-4">
            {filteredSkipped.length > 0 ? (
              <div className="space-y-2">
                {filteredSkipped.map((file, idx) => (
                  <div
                    key={`${file.path}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="break-all font-mono font-semibold text-slate-900">
                        {file.path}
                      </p>
                      <p className="mt-0.5 text-slate-500">
                        {file.language} · {formatBytes(file.size)}
                      </p>
                    </div>
                    <StatusBadge status="partial" label={file.reason} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-slate-500">
                {skippedFiles.length === 0
                  ? "No eligible source files were skipped."
                  : "No skipped files match the filter."}
              </p>
            )}
          </div>
        )}

        {activeTab === "failed" && (
          <div className="mt-4">
            {filteredFailed.length > 0 ? (
              <div className="space-y-2">
                {filteredFailed.map((file, idx) => (
                  <div
                    key={`${file.path}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="break-all font-mono font-semibold text-slate-900">
                        {file.path}
                      </p>
                      <p className="mt-0.5 text-red-700">{file.reason}</p>
                    </div>
                    <span className="font-semibold text-slate-700">
                      {file.language}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-slate-500">
                {failedFiles.length === 0
                  ? "No file retrieval failures occurred."
                  : "No failed files match the filter."}
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default SourceMetricsPage;
