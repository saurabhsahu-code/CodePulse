import EmptyAnalysisState from "../components/EmptyAnalysisState";
import StatusBadge from "../components/StatusBadge";
import { formatNumber } from "../utils/formatters";

const INDICATOR_DEFS = [
  { key: "maintenance", label: "Maintenance Activity" },
  { key: "repositoryStatus", label: "Repository Status" },
  { key: "issueTracking", label: "Issue Tracking" },
  { key: "openWorkItems", label: "Open Work Items" },
  { key: "documentation", label: "Documentation (README)" },
  { key: "codebase", label: "Codebase Composition" },
  { key: "analysisCompleteness", label: "Analysis Completeness" },
];

const formatIndicatorValue = (key, value) => {
  if (value === null || value === undefined) {
    return "Unavailable";
  }

  if (key === "maintenance" && Number.isFinite(value)) {
    return `${value} day(s) since push`;
  }

  if (key === "codebase" && typeof value === "object") {
    return `${formatNumber(value.totalFiles)} files · ${Object.keys(value.languages ?? {}).length} languages`;
  }

  if (typeof value === "boolean") {
    return value ? "Enabled / Found" : "Disabled / Not Found";
  }

  if (Number.isFinite(value)) {
    return formatNumber(value);
  }

  return String(value);
};

function HealthPage({ analysis, onNavigate }) {
  if (!analysis) {
    return (
      <EmptyAnalysisState
        title="Repository Health Unavailable"
        description="Analyze a public GitHub repository first to review its 7 health indicators and rule-based recommendations."
        onNavigateDashboard={() => onNavigate("/")}
      />
    );
  }

  const { health } = analysis;
  const recommendations = health?.recommendations ?? [];

  return (
    <div className="space-y-6">
      {/* Overall Status */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Overall Health Assessment
            </p>
            <div className="mt-2 flex items-center gap-3">
              <StatusBadge status={health.overallStatus} />
              <span className="text-sm text-slate-600">
                Determined transparently from the 7 individual indicators below
                (no arbitrary numerical percentage score).
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Indicators Grid */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Health Indicators
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {INDICATOR_DEFS.map((def) => {
            const indicator = health.indicators?.[def.key] || {
              value: null,
              status: "unknown",
              explanation: "Indicator data unavailable.",
            };

            return (
              <article
                key={def.key}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-800">
                    {def.label}
                  </h3>
                  <StatusBadge status={indicator.status} />
                </div>

                <p className="mt-4 text-xl font-bold text-slate-900">
                  {formatIndicatorValue(def.key, indicator.value)}
                </p>

                <p className="mt-2 text-xs leading-5 text-slate-600">
                  {indicator.explanation}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Actionable Recommendations */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Evidence-Based Recommendations
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Each recommendation corresponds directly to an observed condition in
          repository metadata, tree completeness, or statistical findings.
        </p>

        {recommendations.length > 0 ? (
          <div className="mt-4 space-y-3">
            {recommendations.map((rec) => (
              <article
                key={rec.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    {rec.title}
                  </h3>
                  <StatusBadge
                    status={
                      rec.priority === "high"
                        ? "needs_attention"
                        : rec.priority === "medium"
                          ? "moderate"
                          : "info"
                    }
                    label={`${rec.priority.toUpperCase()} · ${rec.category}`}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-600">
                  <strong className="text-slate-700">Detected condition:</strong>{" "}
                  {rec.reason}
                </p>
                <p className="mt-1 text-xs text-slate-700">
                  <strong>Suggested action:</strong> {rec.action}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            All evaluated repository health indicators are healthy or
            informational; no corrective actions are currently flagged.
          </div>
        )}
      </section>
    </div>
  );
}

export default HealthPage;
