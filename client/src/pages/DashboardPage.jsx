import AnalysisFormBar from "../components/AnalysisFormBar";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import {
  formatDateOnly,
  formatNumber,
  formatPercent,
  formatStatusLabel,
} from "../utils/formatters";

function DashboardPage({
  repositoryUrl,
  onRepositoryUrlChange,
  onAnalyze,
  onCancel,
  onClear,
  loading,
  error,
  analysis,
  onNavigate,
}) {
  const metadata = analysis?.metadata;
  const tree = analysis?.tree;
  const health = analysis?.health;
  const activity = analysis?.activity;
  const anomalies = analysis?.anomalies;
  const metrics = analysis?.metrics;

  const summarySections = analysis
    ? [
        {
          id: "overview",
          path: "/overview",
          title: "Repository Overview",
          badge: (
            <StatusBadge
              status={tree?.truncated ? "partial" : "complete"}
              label={tree?.truncated ? "TRUNCATED TREE" : "COMPLETE TREE"}
            />
          ),
          primaryValue: `${formatNumber(tree?.totalFiles)} files`,
          secondaryText: `${formatNumber(tree?.sourceFiles)} source files across ${Object.keys(tree?.languages ?? {}).length} recognized language(s).`,
        },
        {
          id: "health",
          path: "/health",
          title: "Repository Health",
          badge: <StatusBadge status={health?.overallStatus} />,
          primaryValue: formatStatusLabel(health?.overallStatus),
          secondaryText: `${health?.recommendations?.length ?? 0} evidence-based recommendation(s) derived from 7 indicators.`,
        },
        {
          id: "source-metrics",
          path: "/source-metrics",
          title: "Source Code Metrics",
          badge: <StatusBadge status={metrics?.status} />,
          primaryValue:
            metrics?.summary?.totalLines !== undefined
              ? `${formatNumber(metrics.summary.totalLines)} LOC`
              : "Unavailable",
          secondaryText: `${formatNumber(metrics?.fileCounts?.analyzed)} analyzed / ${formatNumber(metrics?.fileCounts?.eligibleSourceFiles)} eligible source files.`,
        },
        {
          id: "comment-metrics",
          path: "/comment-metrics",
          title: "Comment Metrics",
          badge: (
            <StatusBadge
              status={
                metrics?.summary?.commentSupportedFiles > 0
                  ? metrics?.summary?.commentUnsupportedFiles > 0
                    ? "partial_support"
                    : "supported"
                  : "unsupported"
              }
              label={
                metrics?.summary?.commentSupportedFiles > 0
                  ? metrics?.summary?.commentUnsupportedFiles > 0
                    ? "PARTIAL SUPPORT"
                    : "SUPPORTED"
                  : "UNSUPPORTED"
              }
            />
          ),
          primaryValue:
            metrics?.summary?.commentLinePercentage !== null &&
            metrics?.summary?.commentLinePercentage !== undefined
              ? formatPercent(metrics.summary.commentLinePercentage)
              : "Unavailable",
          secondaryText:
            metrics?.summary?.totalCommentLines !== null &&
            metrics?.summary?.totalCommentLines !== undefined
              ? `${formatNumber(metrics.summary.totalCommentLines)} comment lines across ${formatNumber(metrics.summary.commentSupportedFiles)} supported file(s).`
              : "No analyzed files support deterministic comment metrics.",
        },
        {
          id: "activity",
          path: "/activity",
          title: "Repository Activity",
          badge: (
            <StatusBadge
              status={
                activity?.status === "completed"
                  ? activity.activityStatus
                  : activity?.status
              }
            />
          ),
          primaryValue:
            activity?.status === "completed"
              ? `${formatNumber(activity.commitCount)} commits`
              : "Unavailable",
          secondaryText:
            activity?.status === "completed"
              ? `${formatNumber(activity.contributorCount)} contributor(s) in the last ${activity.analysisPeriodDays} days.`
              : activity?.explanation || "Recent commit history unavailable.",
        },
        {
          id: "anomalies",
          path: "/anomalies",
          title: "Anomaly Detection",
          badge: <StatusBadge status={anomalies?.status} />,
          primaryValue: `${formatNumber(anomalies?.anomalyCount)} anomalies`,
          secondaryText:
            anomalies?.explanation ||
            "Statistical file-size outlier analysis by language.",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <AnalysisFormBar
        repositoryUrl={repositoryUrl}
        onRepositoryUrlChange={onRepositoryUrlChange}
        onSubmit={onAnalyze}
        onCancel={onCancel}
        onClear={onClear}
        loading={loading}
        error={error}
        hasAnalysis={Boolean(analysis)}
      />

      {!analysis && !loading && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              title: "Transparent Health Assessment",
              body: "Evaluates 7 evidence-based indicators including maintenance recency, README documentation, repository state, and tree completeness without arbitrary numeric scores.",
            },
            {
              title: "Bounded Source & Comment Metrics",
              body: "Collects physical LOC, blank lines, and language-aware single-line & block comment lines using deterministic lexical analysis with strict safety limits.",
            },
            {
              title: "Explainable Log-IQR Anomalies",
              body: "Groups source files by programming language and identifies statistical byte-size outliers using log-transformed Interquartile Range thresholds.",
            },
          ].map((card) => (
            <article
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{card.body}</p>
            </article>
          ))}
        </section>
      )}

      {metadata && (
        <>
          {/* Analyzed Repository Banner */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Analyzed Repository
                  </span>
                  <StatusBadge
                    status={metadata.isPublic ? "good" : "info"}
                    label={metadata.isPublic ? "PUBLIC" : "PRIVATE"}
                  />
                  {metadata.archived && (
                    <StatusBadge status="info" label="ARCHIVED" />
                  )}
                  {metadata.disabled && (
                    <StatusBadge status="needs_attention" label="DISABLED" />
                  )}
                </div>

                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                  {metadata.fullName}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {metadata.description || "No repository description provided."}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={metadata.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Open on GitHub →
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate("/overview")}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Full Overview
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:grid-cols-4">
              <div>
                <span>Primary Language</span>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {metadata.language || "Not specified"}
                </p>
              </div>
              <div>
                <span>Default Branch</span>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {metadata.defaultBranch || "Unavailable"}
                </p>
              </div>
              <div>
                <span>Last Pushed</span>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {formatDateOnly(metadata.pushedAt)}
                </p>
              </div>
              <div>
                <span>Stars / Forks</span>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {formatNumber(metadata.stars)} ★ · {formatNumber(metadata.forks)} forks
                </p>
              </div>
            </div>
          </section>

          {/* Summary Grid linking to every analysis view */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Analysis Modules
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Select any module card to explore detailed metrics, charts, and
                explanations.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {summarySections.map((section) => (
                <article
                  key={section.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-700">
                        {section.title}
                      </h3>
                      {section.badge}
                    </div>
                    <p className="mt-3 text-2xl font-bold text-slate-900">
                      {section.primaryValue}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {section.secondaryText}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => onNavigate(section.path)}
                      className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Inspect {section.title} →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Quick Key Metrics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Stars"
              value={formatNumber(metadata.stars)}
              helper="GitHub stargazers"
            />
            <MetricCard
              label="Forks"
              value={formatNumber(metadata.forks)}
              helper="Repository forks"
            />
            <MetricCard
              label="Open Work Items"
              value={formatNumber(metadata.openIssues)}
              helper="Open issues and PRs (informational)"
            />
            <MetricCard
              label="Analyzed Source LOC"
              value={
                metrics?.summary?.totalLines !== undefined
                  ? formatNumber(metrics.summary.totalLines)
                  : "Unavailable"
              }
              helper={
                metrics?.status
                  ? `Collection status: ${formatStatusLabel(metrics.status)}`
                  : "Source line metrics"
              }
            />
          </section>

          {/* Top Recommendations Preview */}
          {Array.isArray(health?.recommendations) &&
            health.recommendations.length > 0 && (
              <section className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Key Actionable Recommendations
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Generated directly from detected repository conditions.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate("/health")}
                    className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    View all in Repository Health →
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  {health.recommendations.slice(0, 3).map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {rec.title}
                        </p>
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
                      <p className="mt-1.5 text-xs leading-5 text-slate-600">
                        {rec.reason} {rec.action}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
        </>
      )}
    </div>
  );
}

export default DashboardPage;
