import { useState } from "react";
import EmptyAnalysisState from "../components/EmptyAnalysisState";
import StatusBadge from "../components/StatusBadge";
import { formatNumber } from "../utils/formatters";

function AnomaliesPage({ analysis, onNavigate }) {
  const [selectedLanguage, setSelectedLanguage] = useState("ALL");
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
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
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
    const matchesQuery =
      !normalizedQuery || file.path?.toLowerCase().includes(normalizedQuery);
    return matchesLang && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {anomalyData.sourceTreeTruncated && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <strong>Partial Tree Warning:</strong> GitHub truncated the recursive
          file tree for this repository. Statistical thresholds only reflect the
          discovered subset of files.
        </div>
      )}

      {/* Detection Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Detection Status
            </p>
            <div className="mt-2">
              <StatusBadge status={anomalyData.status} />
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-medium text-slate-500">
              Detected Statistical Outliers
            </p>
            <p className="mt-1 text-3xl font-bold text-slate-900">
              {formatNumber(anomalyData.anomalyCount)}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Valid Source Files</p>
            <p className="mt-1 font-semibold text-slate-900">
              {formatNumber(anomalyData.sampleSize)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Method</p>
            <p className="mt-1 font-semibold text-slate-900">
              {anomalyData.method}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Analyzed Language Groups</p>
            <p className="mt-1 font-semibold text-slate-900">
              {formatNumber(anomalyData.analyzedGroups)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Skipped Groups (&lt;{anomalyData.minimumGroupSize ?? 8} files)</p>
            <p className="mt-1 font-semibold text-slate-900">
              {formatNumber(anomalyData.skippedGroups)}
            </p>
          </div>
        </div>

        <p className="mt-4 rounded-lg bg-slate-50 p-3.5 text-sm leading-6 text-slate-700">
          {anomalyData.explanation}
        </p>
      </section>

      {/* Language Thresholds */}
      {languageThresholds.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-slate-900">
            Language-Specific Upper IQR Thresholds
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {languageThresholds.map((item) => (
              <article
                key={item.language}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900">{item.language}</h3>
                  <StatusBadge
                    status={item.anomalyCount > 0 ? "moderate" : "good"}
                    label={`${item.anomalyCount} outlier(s)`}
                  />
                </div>
                <p className="mt-3 text-xl font-bold text-slate-900">
                  {item.formattedThreshold}
                </p>
                <p className="mt-1 text-xs text-slate-500">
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
        <section className="rounded-xl border border-slate-200 bg-white p-6">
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
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Flagged Files ({filteredAnomalies.length})
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Statistical outliers exceeding their language threshold. Size
              outliers are structural signals, not proof of defective code or
              security vulnerabilities.
            </p>
          </div>

          {anomalyFiles.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                aria-label="Filter anomalies by language"
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500"
              >
                <option value="ALL">All Languages ({anomalyFiles.length})</option>
                {availableLanguages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>

              <input
                type="search"
                value={pathQuery}
                onChange={(e) => setPathQuery(e.target.value)}
                placeholder="Search file path..."
                aria-label="Search anomalous file paths"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          )}
        </div>

        {filteredAnomalies.length > 0 ? (
          <div className="mt-4 space-y-3">
            {filteredAnomalies.map((file, index) => (
              <article
                key={`${file.path}-${index}`}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="break-all font-mono text-sm font-semibold text-slate-900">
                      {file.path}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {file.language}
                      {file.thresholdRatio
                        ? ` · ${file.thresholdRatio}× language threshold`
                        : ""}
                    </p>
                  </div>

                  <StatusBadge
                    status={file.severity === "high" ? "high" : "moderate"}
                    label={
                      file.severity
                        ? `${file.severity.toUpperCase()} OUTLIER`
                        : "OUTLIER"
                    }
                  />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <span className="text-slate-500">Measured File Size</span>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">
                      {file.formattedSize}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Language Upper Threshold</span>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">
                      {file.formattedThreshold}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-5 text-slate-700">
                  <strong>Why flagged:</strong> {file.explanation}
                </p>

                {file.recommendation && (
                  <p className="mt-1 text-xs leading-5 text-slate-600">
                    <strong>Recommended investigation:</strong>{" "}
                    {file.recommendation}
                  </p>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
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
