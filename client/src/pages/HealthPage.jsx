import EmptyAnalysisState from "../components/EmptyAnalysisState";
import {
  ActivityIcon,
  ArrowRightIcon,
  BookIcon,
  CheckCircleIcon,
  ClockIcon,
  GitBranchIcon,
  HealthIcon,
  InfoIcon,
  LayersIcon,
  ShieldCheckIcon,
} from "../components/Icons";
import StatusBadge from "../components/StatusBadge";
import { formatNumber } from "../utils/formatters";

const INDICATOR_DEFS = [
  { key: "maintenance", label: "Maintenance Activity", icon: ClockIcon },
  { key: "repositoryStatus", label: "Repository Status", icon: GitBranchIcon },
  { key: "issueTracking", label: "Issue Tracking", icon: InfoIcon },
  { key: "openWorkItems", label: "Open Work Items", icon: ActivityIcon },
  { key: "documentation", label: "Documentation (README)", icon: BookIcon },
  { key: "codebase", label: "Codebase Composition", icon: LayersIcon },
  {
    key: "analysisCompleteness",
    label: "Analysis Completeness",
    icon: ShieldCheckIcon,
  },
];

const STATUS_TINT = {
  good: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  moderate: "bg-amber-50 text-amber-600 ring-amber-100",
  needs_attention: "bg-red-50 text-red-600 ring-red-100",
  info: "bg-blue-50 text-blue-600 ring-blue-100",
  unknown: "bg-slate-100 text-slate-600 ring-slate-200",
};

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

const getRecommendationTarget = (rec) => {
  switch (rec?.id) {
    case "review-file-size-anomalies":
      return { path: "/anomalies", label: "Inspect Anomalies" };
    case "bounded-source-metrics":
      return { path: "/source-metrics", label: "View Source Metrics" };
    case "stale-maintenance":
    case "moderate-maintenance":
      return { path: "/activity", label: "View Activity" };
    case "add-readme":
    case "truncated-file-tree":
      return { path: "/overview", label: "View Overview" };
    default:
      return null;
  }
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

  const statusCounts = INDICATOR_DEFS.reduce(
    (acc, def) => {
      const status = health.indicators?.[def.key]?.status || "unknown";
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    },
    { good: 0, moderate: 0, needs_attention: 0, info: 0, unknown: 0 }
  );

  return (
    <div className="space-y-6">
      {/* Overall Status */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
              <HealthIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Overall Health Assessment
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <StatusBadge status={health.overallStatus} />
                <span className="text-sm text-slate-600">
                  Determined transparently from the 7 individual indicators
                  below (no arbitrary numerical percentage score).
                </span>
              </div>
            </div>
          </div>

          <div className="tabular-nums flex flex-wrap gap-2">
            <span className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-emerald-800">
              {statusCounts.good} Good
            </span>
            {statusCounts.moderate > 0 && (
              <span className="rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-1.5 text-xs font-semibold text-amber-800">
                {statusCounts.moderate} Moderate
              </span>
            )}
            {statusCounts.needs_attention > 0 && (
              <span className="rounded-lg border border-red-200/80 bg-red-50/70 px-3 py-1.5 text-xs font-semibold text-red-800">
                {statusCounts.needs_attention} Needs Attention
              </span>
            )}
            <span className="rounded-lg border border-blue-200/80 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-blue-800">
              {statusCounts.info} Informational
            </span>
          </div>
        </div>
      </section>

      {/* Indicators Grid */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Health Indicators (7)
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Every indicator reports its measured value, deterministic status,
            and evidence explanation.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {INDICATOR_DEFS.map((def) => {
            const indicator = health.indicators?.[def.key] || {
              value: null,
              status: "unknown",
              explanation: "Indicator data unavailable.",
            };
            const Icon = def.icon;
            const iconTone =
              STATUS_TINT[indicator.status] || STATUS_TINT.unknown;

            return (
              <article
                key={def.key}
                className="cp-card-interactive flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${iconTone}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <h3 className="text-sm font-bold text-slate-800">
                        {def.label}
                      </h3>
                    </div>
                    <StatusBadge status={indicator.status} />
                  </div>

                  <p className="tabular-nums mt-4 text-xl font-bold tracking-tight text-slate-900">
                    {formatIndicatorValue(def.key, indicator.value)}
                  </p>
                </div>

                <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-600">
                  {indicator.explanation}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Actionable Recommendations */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Evidence-Based Recommendations
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Each recommendation corresponds directly to an observed condition in
              repository metadata, tree completeness, or statistical findings.
            </p>
          </div>
          <span className="tabular-nums rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
            {recommendations.length} recommendation
            {recommendations.length === 1 ? "" : "s"}
          </span>
        </div>

        {recommendations.length > 0 ? (
          <div className="mt-4 space-y-3">
            {recommendations.map((rec) => {
              const target = getRecommendationTarget(rec);
              return (
                <article
                  key={rec.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-slate-300 hover:bg-white"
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
                  <p className="mt-2 text-xs leading-5 text-slate-600">
                    <strong className="text-slate-800">
                      Detected condition:
                    </strong>{" "}
                    {rec.reason}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-700">
                    <strong className="text-slate-800">
                      Suggested action:
                    </strong>{" "}
                    {rec.action}
                  </p>

                  {target && (
                    <div className="mt-3 border-t border-slate-200/70 pt-2.5">
                      <button
                        type="button"
                        onClick={() => onNavigate(target.path)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                      >
                        <span>{target.label}</span>
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 text-sm text-emerald-900">
            <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>
              All evaluated repository health indicators are healthy or
              informational; no corrective actions are currently flagged.
            </span>
          </div>
        )}
      </section>
    </div>
  );
}

export default HealthPage;
