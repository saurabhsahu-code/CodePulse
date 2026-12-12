import { useState } from "react";
import EmptyAnalysisState from "../components/EmptyAnalysisState";
import {
  AnomalyIcon,
  InfoIcon,
  SearchIcon,
} from "../components/Icons";
import StatusBadge from "../components/StatusBadge";
import { formatNumber } from "../utils/formatters";

function AnomaliesPage({ analysis, onNavigate }) {
  const [selectedLanguage, setSelectedLanguage] = useState("ALL");
  const [selectedSeverity, setSelectedSeverity] = useState("ALL");
  const [pathQuery, setPathQuery] = useState("");

  if (!analysis) {
    return (
      <EmptyAnalysisState
        title="Anomaly Detection Unavailable"
        description="Analyze a public GitHub repository first to inspect language-specific log-IQR thresholds and unusually large source files."
        onNavigateDashboard={() => onNavigate("/")}
      />
    );
  }

  const anomalyData = analysis.anomalies;

  if (!anomalyData) {
    return (
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        Anomaly detection results were not present in the analysis response.
      </section>
    );
  }

  const anomalyFiles = anomalyData.anomalies ?? [];
  const skippedLanguages = anomalyData.skippedLanguages ?? [];

  const languageThresholds = Object.entries(
    anomalyData.thresholdsByLanguage ?? {}
  ).map(([language, details]) => ({
    language,
    ...details,
  }));

  const availableLanguages = Array.from(
    new Set(anomalyFiles.map((file) => file.language).filter(Boolean))
  ).sort();

  const normalizedQuery = pathQuery.trim().toLowerCase();
  const filteredAnomalies = anomalyFiles.filter((file) => {
    const matchesLang =
      selectedLanguage === "ALL" || file.language === selectedLanguage;
    const fileSeverity = (file.severity || "moderate").toLowerCase();
    const matchesSeverity =
      selectedSeverity === "ALL" || fileSeverity === selectedSeverity;
    const matchesQuery =
      !normalizedQuery || file.path?.toLowerCase().includes(normalizedQuery);
    return matchesLang && matchesSeverity && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {anomalyData.sourceTreeTruncated && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-sm text-amber-900 shadow-xs">
          <AnomalyIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <strong>Partial Tree Warning:</strong> GitHub truncated the
            recursive file tree for this repository. Statistical thresholds only
            reflect the discovered subset of files.
          </div>
        </div>
      )}

      {/* Detection Summary */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
              <AnomalyIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Detection Status
              </p>
              <div className="mt-2">
                <StatusBadge status={anomalyData.status} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-5 py-3 text-left sm:text-right">
            <p className="text-xs font-medium text-slate-500">
              Detected Statistical Outliers
            </p>
            <p className="tabular-nums mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {formatNumber(anomalyData.anomalyCount)}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3.5 border-t border-slate-100 pt-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-xs font-medium text-slate-500">
              Valid Source Files
            </p>
            <p className="tabular-nums mt-1 text-base font-bold text-slate-900">
              {formatNumber(anomalyData.sampleSize)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-xs font-medium text-slate-500">Method</p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {anomalyData.method}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-xs font-medium text-slate-500">
              Analyzed Language Groups
            </p>
            <p className="tabular-nums mt-1 text-base font-bold text-slate-900">
              {formatNumber(anomalyData.analyzedGroups)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-xs font-medium text-slate-500">
              Skipped Groups (&lt;{anomalyData.minimumGroupSize ?? 8} files)
            </p>
            <p className="tabular-nums mt-1 text-base font-bold text-slate-900">
              {formatNumber(anomalyData.skippedGroups)}
            </p>
          </div>
        </div>

        <p className="mt-4 rounded-xl border border-slate-200/70 bg-slate-50/80 p-3.5 text-sm leading-6 text-slate-700">
          {anomalyData.explanation}
        </p>

        {/* Explicit structural vs defect disclaimer */}
        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/70 p-3.5 text-xs leading-5 text-blue-900">
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <p>
            <strong>Interpretation Note:</strong> File-size anomalies are
            purely structural statistical signals derived from byte-size
            distributions within each language. A flagged file is not proof of a
            code defect, bug, or security vulnerability—it may be an intentional
            generated bundle, fixture, or a candidate for modularization review.
          </p>
        </div>
      </section>

      {/* Language Thresholds */}
      {languageThresholds.length > 0 && (
        <section>
          <div className="mb-3">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Language-Specific Upper IQR Thresholds
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Upper fence threshold computed independently per language from{" "}
              <span className="font-mono text-xs">ln(1 + bytes)</span>.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
            {languageThresholds.map((item) => (
              <article
                key={item.language}
                className="cp-card-interactive rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900">{item.language}</h3>
                  <StatusBadge
                    status={item.anomalyCount > 0 ? "moderate" : "good"}
                    label={`${item.anomalyCount} outlier(s)`}
                  />
                </div>
                <p className="tabular-nums mt-3 text-xl font-bold tracking-tight text-slate-900">
                  {item.formattedThreshold}
                </p>
                <p className="tabular-nums mt-1 text-xs text-slate-500">
                  Upper fence threshold · Sample size:{" "}
                  {formatNumber(item.sampleSize)} files
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Informational Skipped Language Groups */}
      {skippedLanguages.length > 0 && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Informational: Skipped Language Groups
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Excluded from outlier detection to prevent false positives when
                fewer than {anomalyData.minimumGroupSize ?? 8} files exist.
              </p>
            </div>
            <StatusBadge status="info" label="INFORMATIONAL" />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {skippedLanguages.map((item) => (
              <span
                key={item.language}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
              >
                <strong>{item.language}</strong> ({item.sampleSize} file
                {item.sampleSize === 1 ? "" : "s"})
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Detected Anomalies */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200/80 pb-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Flagged Files ({filteredAnomalies.length})
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Source files exceeding their language-specific statistical upper
              threshold.
            </p>
          </div>

          {anomalyFiles.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                aria-label="Filter anomalies by language"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">
                  All Languages ({anomalyFiles.length})
                </option>
                {availableLanguages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>

              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                aria-label="Filter anomalies by severity"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All Severities</option>
                <option value="high">High Outlier</option>
                <option value="moderate">Moderate Outlier</option>
              </select>

              <div className="relative min-w-[200px] flex-1 sm:flex-none">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                  <SearchIcon className="h-3.5 w-3.5" />
                </span>
                <input
                  type="search"
                  value={pathQuery}
                  onChange={(e) => setPathQuery(e.target.value)}
                  placeholder="Search file path..."
                  aria-label="Search anomalous file paths"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          )}
        </div>

        {filteredAnomalies.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Flagged File &amp; Explanation</th>
                  <th className="py-3 pr-4">Language</th>
                  <th className="py-3 pr-4 text-right">Measured Size</th>
                  <th className="py-3 pr-4 text-right">Upper Threshold</th>
                  <th className="py-3 text-right">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAnomalies.map((file, index) => (
                  <tr
                    key={`${file.path}-${index}`}
                    className="align-top transition-colors hover:bg-slate-50/75"
                  >
                    <td className="py-4 pr-4">
                      <p className="break-all font-mono text-xs font-semibold text-slate-900 sm:text-sm">
                        {file.path}
                      </p>
                      <p className="mt-1.5 text-xs leading-5 text-slate-600">
                        <strong className="text-slate-700">Why flagged:</strong>{" "}
                        {file.explanation}
                      </p>
                      {file.recommendation && (
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          <strong className="text-slate-700">
                            Recommended check:
                          </strong>{" "}
                          {file.recommendation}
                        </p>
                      )}
                    </td>
                    <td className="py-4 pr-4 whitespace-nowrap">
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {file.language}
                      </span>
                      {file.thresholdRatio && (
                        <p className="tabular-nums mt-1.5 text-xs font-medium text-slate-500">
                          {file.thresholdRatio}× threshold
                        </p>
                      )}
                    </td>
                    <td className="tabular-nums py-4 pr-4 text-right font-bold whitespace-nowrap text-slate-900">
                      {file.formattedSize}
                    </td>
                    <td className="tabular-nums py-4 pr-4 text-right font-medium whitespace-nowrap text-slate-600">
                      {file.formattedThreshold}
                    </td>
                    <td className="py-4 text-right whitespace-nowrap">
                      <StatusBadge
                        status={file.severity === "high" ? "high" : "moderate"}
                        label={
                          file.severity
                            ? `${file.severity.toUpperCase()} OUTLIER`
                            : "OUTLIER"
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-slate-200/70 bg-slate-50 p-6 text-center text-sm text-slate-500">
            {anomalyFiles.length === 0
              ? anomalyData.status === "insufficient_data"
                ? "Anomaly detection did not run on any language group due to insufficient sample size."
                : "No file-size anomalies exceeded language-specific thresholds."
              : "No anomalies match the selected filter criteria."}
          </div>
        )}
      </section>
    </div>
  );
}

export default AnomaliesPage;
