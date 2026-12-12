import { useState } from "react";
import EmptyAnalysisState from "../components/EmptyAnalysisState";
import {
  CodeMetricsIcon,
  LayersIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "../components/Icons";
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
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        Source-code metrics were not returned by the analysis response.
      </section>
    );
  }

  const {
    summary,
    fileCounts,
    languages = {},
    skippedFiles = [],
    failedFiles = [],
    limits,
  } = metrics;

  const languageEntries = Object.entries(languages)
    .map(([language, data]) => ({ language, ...data }))
    .sort((a, b) => b.totalLines - a.totalLines);

  const maxLanguageLines = languageEntries[0]?.totalLines || 1;

  const eligibleCount = fileCounts?.eligibleSourceFiles ?? 0;
  const analyzedCount = fileCounts?.analyzed ?? 0;
  const coveragePct =
    eligibleCount > 0 ? Math.round((analyzedCount / eligibleCount) * 100) : 0;

  const normalizedFilter = fileFilter.trim().toLowerCase();
  const filteredSkipped = skippedFiles.filter(
    (file) =>
      !normalizedFilter ||
      file.path?.toLowerCase().includes(normalizedFilter) ||
      file.reason?.toLowerCase().includes(normalizedFilter)
  );
  const filteredFailed = failedFiles.filter(
    (file) =>
      !normalizedFilter ||
      file.path?.toLowerCase().includes(normalizedFilter) ||
      file.reason?.toLowerCase().includes(normalizedFilter)
  );

  return (
    <div className="space-y-6">
      {/* Completeness Status Banner */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
              <CodeMetricsIcon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Collection Completeness
              </p>
              <p className="mt-1.5 max-w-3xl text-sm leading-6 text-slate-700">
                {metrics.explanation}
              </p>
            </div>
          </div>
          <StatusBadge status={metrics.status} />
        </div>

        {/* Visual subset indicator */}
        {eligibleCount > 0 && (
          <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                Analyzed Subset vs. Total Eligible Source Files
              </span>
              <span className="tabular-nums font-semibold text-indigo-700">
                {formatNumber(analyzedCount)} / {formatNumber(eligibleCount)}{" "}
                files ({coveragePct}%)
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-200/80">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${Math.min(100, coveragePct)}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Eligible Source Files
            </p>
            <p className="tabular-nums mt-1 text-lg font-bold text-slate-900">
              {formatNumber(fileCounts?.eligibleSourceFiles)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Analyzed</p>
            <p className="tabular-nums mt-1 text-lg font-bold text-emerald-700">
              {formatNumber(fileCounts?.analyzed)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Skipped</p>
            <p className="tabular-nums mt-1 text-lg font-bold text-amber-700">
              {formatNumber(fileCounts?.skipped)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Failed</p>
            <p className="tabular-nums mt-1 text-lg font-bold text-red-700">
              {formatNumber(fileCounts?.failed)}
            </p>
          </div>
        </div>
      </section>

      {/* Summary KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Physical Lines"
          icon={CodeMetricsIcon}
          accent="indigo"
          value={formatNumber(summary?.totalLines)}
          rawNumericValue={summary?.totalLines}
          numericFormatter={formatNumber}
          helper="Across all analyzed source files"
        />
        <MetricCard
          label="Non-Blank Lines"
          icon={LayersIcon}
          accent="blue"
          value={formatNumber(summary?.nonBlankLines)}
          rawNumericValue={summary?.nonBlankLines}
          numericFormatter={formatNumber}
          helper="Lines containing non-whitespace characters"
        />
        <MetricCard
          label="Blank Lines"
          icon={LayersIcon}
          accent="slate"
          value={formatNumber(summary?.blankLines)}
          rawNumericValue={summary?.blankLines}
          numericFormatter={formatNumber}
          helper="Whitespace-only physical lines"
        />
        <MetricCard
          label="Blank Line Density"
          icon={ShieldCheckIcon}
          accent="cyan"
          value={formatPercent(summary?.blankLinePercentage)}
          rawNumericValue={summary?.blankLinePercentage}
          numericFormatter={(n) => `${n}%`}
          helper="Blank lines / total physical lines"
        />
      </section>

      {/* Safety Limits Applied */}
      {limits && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <ShieldCheckIcon className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Bounded Collection Safety Limits
            </h2>
          </div>
          <div className="mt-3.5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3 lg:grid-cols-5">
            {[
              {
                label: "Max Files Analyzed",
                value: formatNumber(limits.maxFilesAnalyzed),
              },
              {
                label: "Max File Size",
                value: formatBytes(limits.maxFileSizeBytes),
              },
              {
                label: "Concurrency Limit",
                value: formatNumber(limits.concurrencyLimit),
              },
              {
                label: "Per-File Timeout",
                value: `${formatNumber(limits.perFileTimeoutMs)} ms`,
              },
              {
                label: "Global Timeout",
                value: `${formatNumber(limits.globalTimeoutMs)} ms`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-3"
              >
                <span className="text-slate-500">{item.label}</span>
                <p className="tabular-nums mt-1 font-semibold text-slate-900">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tabbed Breakdown */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Source metric views"
          >
            {[
              {
                id: "languages",
                label: `Per-Language (${languageEntries.length})`,
              },
              {
                id: "skipped",
                label: `Skipped Files (${skippedFiles.length})`,
              },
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
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab !== "languages" && (
            <div className="relative w-full sm:w-64">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                <SearchIcon className="h-3.5 w-3.5" />
              </span>
              <input
                type="search"
                value={fileFilter}
                onChange={(e) => setFileFilter(e.target.value)}
                placeholder="Filter by path or reason..."
                aria-label="Filter files by path or reason"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          )}
        </div>

        {activeTab === "languages" && (
          <div className="mt-4 overflow-x-auto">
            {languageEntries.length > 0 ? (
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pr-4">Language</th>
                    <th className="py-3 pr-4 text-right">Files</th>
                    <th className="py-3 pr-4 text-right">Total Lines</th>
                    <th className="py-3 pr-4 text-right">Non-Blank</th>
                    <th className="py-3 text-right">Blank</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {languageEntries.map((row) => {
                    const sharePct = Math.max(
                      4,
                      Math.round((row.totalLines / maxLanguageLines) * 100)
                    );
                    return (
                      <tr
                        key={row.language}
                        className="transition-colors hover:bg-slate-50/80"
                      >
                        <td className="py-3.5 pr-4">
                          <span className="font-semibold text-slate-900">
                            {row.language}
                          </span>
                          <div className="mt-1.5 h-1.5 w-32 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-indigo-500"
                              style={{ width: `${sharePct}%` }}
                            />
                          </div>
                        </td>
                        <td className="tabular-nums py-3.5 pr-4 text-right text-slate-700">
                          {formatNumber(row.filesAnalyzed)}
                        </td>
                        <td className="tabular-nums py-3.5 pr-4 text-right font-semibold text-slate-900">
                          {formatNumber(row.totalLines)}
                        </td>
                        <td className="tabular-nums py-3.5 pr-4 text-right text-slate-700">
                          {formatNumber(row.nonBlankLines)}
                        </td>
                        <td className="tabular-nums py-3.5 text-right text-slate-600">
                          {formatNumber(row.blankLines)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">
                No source files were analyzed for line metrics.
              </p>
            )}
          </div>
        )}

        {activeTab === "skipped" && (
          <div className="mt-4">
            {filteredSkipped.length > 0 ? (
              <div className="space-y-2.5">
                {filteredSkipped.map((file, idx) => (
                  <div
                    key={`${file.path}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-xs"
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
              <p className="py-8 text-center text-sm text-slate-500">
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
              <div className="space-y-2.5">
                {filteredFailed.map((file, idx) => (
                  <div
                    key={`${file.path}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200/80 bg-red-50/70 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="break-all font-mono font-semibold text-slate-900">
                        {file.path}
                      </p>
                      <p className="mt-0.5 text-red-700">{file.reason}</p>
                    </div>
                    <span className="rounded-md border border-red-200 bg-white px-2.5 py-1 font-semibold text-slate-700">
                      {file.language}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">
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
