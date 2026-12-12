import ActivityTimelineChart from "../components/ActivityTimelineChart";
import AnalysisFormBar from "../components/AnalysisFormBar";
import AnimatedNumber from "../components/AnimatedNumber";
import {
  ActivityIcon,
  AnomalyIcon,
  ArrowRightIcon,
  CodeMetricsIcon,
  CommentIcon,
  ExternalLinkIcon,
  GitBranchIcon,
  HealthIcon,
  LayersIcon,
  OverviewIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "../components/Icons";
import LoadingSkeleton from "../components/LoadingSkeleton";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import {
  formatDateOnly,
  formatNumber,
  formatPercent,
  formatStatusLabel,
} from "../utils/formatters";

const MODULE_ACCENTS = {
  blue: {
    iconWrap: "bg-blue-50 text-blue-600 ring-blue-100",
    hoverBorder: "hover:border-blue-300",
    link: "text-blue-600 group-hover:text-blue-700",
  },
  emerald: {
    iconWrap: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    hoverBorder: "hover:border-emerald-300",
    link: "text-emerald-700 group-hover:text-emerald-800",
  },
  indigo: {
    iconWrap: "bg-indigo-50 text-indigo-600 ring-indigo-100",
    hoverBorder: "hover:border-indigo-300",
    link: "text-indigo-600 group-hover:text-indigo-700",
  },
  cyan: {
    iconWrap: "bg-sky-50 text-sky-600 ring-sky-100",
    hoverBorder: "hover:border-sky-300",
    link: "text-sky-700 group-hover:text-sky-800",
  },
  amber: {
    iconWrap: "bg-amber-50 text-amber-600 ring-amber-100",
    hoverBorder: "hover:border-amber-300",
    link: "text-amber-700 group-hover:text-amber-800",
  },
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
      return { path: "/health", label: "View in Health" };
  }
};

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

  const languageCount = Object.keys(tree?.languages ?? {}).length;

  const healthyIndicatorCount = health?.indicators
    ? Object.values(health.indicators).filter((item) => item?.status === "good")
        .length
    : 0;

  const summarySections = analysis
    ? [
        {
          id: "overview",
          path: "/overview",
          title: "Repository Overview",
          icon: OverviewIcon,
          accent: "blue",
          badge: (
            <StatusBadge
              status={tree?.truncated ? "partial" : "complete"}
              label={tree?.truncated ? "TRUNCATED TREE" : "COMPLETE TREE"}
            />
          ),
          primaryNode:
            typeof tree?.totalFiles === "number" ? (
              <>
                <AnimatedNumber value={tree.totalFiles} /> files
              </>
            ) : (
              "Unavailable"
            ),
          secondaryText: `${formatNumber(tree?.sourceFiles)} source files across ${languageCount} recognized language(s).`,
        },
        {
          id: "health",
          path: "/health",
          title: "Repository Health",
          icon: HealthIcon,
          accent: "emerald",
          badge: <StatusBadge status={health?.overallStatus} />,
          primaryNode: formatStatusLabel(health?.overallStatus),
          secondaryText: `${health?.recommendations?.length ?? 0} evidence-based recommendation(s) derived from 7 indicators.`,
        },
        {
          id: "source-metrics",
          path: "/source-metrics",
          title: "Source Code Metrics",
          icon: CodeMetricsIcon,
          accent: "indigo",
          badge: <StatusBadge status={metrics?.status} />,
          primaryNode:
            typeof metrics?.summary?.totalLines === "number" ? (
              <>
                <AnimatedNumber value={metrics.summary.totalLines} /> LOC
              </>
            ) : (
              "Unavailable"
            ),
          secondaryText: `${formatNumber(metrics?.fileCounts?.analyzed)} analyzed / ${formatNumber(metrics?.fileCounts?.eligibleSourceFiles)} eligible source files.`,
        },
        {
          id: "comment-metrics",
          path: "/comment-metrics",
          title: "Comment Metrics",
          icon: CommentIcon,
          accent: "cyan",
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
          primaryNode:
            typeof metrics?.summary?.commentLinePercentage === "number" ? (
              <AnimatedNumber
                value={metrics.summary.commentLinePercentage}
                formatter={(n) => `${n}%`}
              />
            ) : metrics?.summary?.commentLinePercentage !== null &&
              metrics?.summary?.commentLinePercentage !== undefined ? (
              formatPercent(metrics.summary.commentLinePercentage)
            ) : (
              "Unavailable"
            ),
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
          icon: ActivityIcon,
          accent: "blue",
          badge: (
            <StatusBadge
              status={
                activity?.status === "completed"
                  ? activity.activityStatus
                  : activity?.status
              }
            />
          ),
          primaryNode:
            activity?.status === "completed" &&
            typeof activity.commitCount === "number" ? (
              <>
                <AnimatedNumber value={activity.commitCount} /> commits
              </>
            ) : (
              "Unavailable"
            ),
          secondaryText:
            activity?.status === "completed"
              ? `${formatNumber(activity.contributorCount)} contributor(s) in the last ${activity.analysisPeriodDays} days.`
              : activity?.explanation || "Recent commit history unavailable.",
        },
        {
          id: "anomalies",
          path: "/anomalies",
          title: "Anomaly Detection",
          icon: AnomalyIcon,
          accent: "amber",
          badge: <StatusBadge status={anomalies?.status} />,
          primaryNode:
            typeof anomalies?.anomalyCount === "number" ? (
              <>
                <AnimatedNumber value={anomalies.anomalyCount} /> anomalies
              </>
            ) : (
              `${formatNumber(anomalies?.anomalyCount)} anomalies`
            ),
          secondaryText:
            anomalies?.explanation ||
            "Statistical file-size outlier analysis by language.",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <section className="cp-hero-grid relative overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br from-white via-blue-50/40 to-indigo-50/50 px-6 py-7 shadow-xs sm:px-8 sm:py-8">
        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-white/90 px-3 py-1 text-xs font-semibold text-blue-700 shadow-2xs">
              <SparklesIcon className="h-3.5 w-3.5 text-indigo-600" />
              <span>Explainable Repository Intelligence</span>
            </span>

            <h2 className="mt-3.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Understand your repository. Improve its health.
            </h2>

            <p className="mt-2.5 text-sm leading-6 text-slate-600 sm:text-base">
              Analyze repository structure, maintenance activity and statistical
              anomalies with transparent, explainable insights.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
            <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 shadow-2xs">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Health Indicators
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-800">
                7 Evidence Signals
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 shadow-2xs">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Outlier Method
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-800">
                Log-Transformed IQR
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Repository Analysis Form Panel */}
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

      {/* Loading State */}
      {loading && <LoadingSkeleton />}

      {/* Empty State Capabilities */}
      {!analysis && !loading && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              icon: ShieldCheckIcon,
              tone: "bg-emerald-50 text-emerald-600 ring-emerald-100",
              title: "Transparent Health Assessment",
              body: "Evaluates 7 evidence-based indicators including maintenance recency, README documentation, repository state, and tree completeness without arbitrary numeric scores.",
            },
            {
              icon: CodeMetricsIcon,
              tone: "bg-indigo-50 text-indigo-600 ring-indigo-100",
              title: "Bounded Source & Comment Metrics",
              body: "Collects physical LOC, blank lines, and language-aware single-line & block comment lines using deterministic lexical analysis with strict safety limits.",
            },
            {
              icon: AnomalyIcon,
              tone: "bg-amber-50 text-amber-600 ring-amber-100",
              title: "Explainable Log-IQR Anomalies",
              body: "Groups source files by programming language and identifies statistical byte-size outliers using log-transformed Interquartile Range thresholds.",
            },
          ].map((card) => {
            const CardIcon = card.icon;
            return (
              <article
                key={card.title}
                className="cp-card-interactive rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
              >
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ring-1 ${card.tone}`}
                >
                  <CardIcon className="h-4 w-4" />
                </span>
                <h3 className="mt-3.5 text-sm font-bold text-slate-900">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">
                  {card.body}
                </p>
              </article>
            );
          })}
        </section>
      )}

      {/* Analyzed Repository Dashboard */}
      {metadata && !loading && (
        <>
          {/* Analyzed Repository Banner */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <GitBranchIcon className="h-3.5 w-3.5 text-blue-600" />
                    <span>Analyzed Repository</span>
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

                <h2 className="mt-2.5 break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {metadata.fullName}
                </h2>
                <p className="mt-1.5 max-w-3xl text-sm leading-6 text-slate-600">
                  {metadata.description || "No repository description provided."}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2.5">
                <a
                  href={metadata.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <span>Open on GitHub</span>
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate("/overview")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
                >
                  <span>Full Overview</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-xs sm:grid-cols-3 lg:grid-cols-5">
              <div>
                <span className="text-slate-500">Primary Language</span>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {metadata.language || "Not specified"}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Default Branch</span>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                  {metadata.defaultBranch || "Unavailable"}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Last Pushed</span>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {formatDateOnly(metadata.pushedAt)}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Stars &amp; Forks</span>
                <p className="tabular-nums mt-1 text-sm font-semibold text-slate-900">
                  {formatNumber(metadata.stars)} ★ ·{" "}
                  {formatNumber(metadata.forks)} forks
                </p>
              </div>
              <div>
                <span className="text-slate-500">Open Work Items</span>
                <p className="tabular-nums mt-1 text-sm font-semibold text-slate-900">
                  {formatNumber(metadata.openIssues)}
                </p>
              </div>
            </div>
          </section>

          {/* Repository Summary KPI Strip */}
          <section aria-label="Repository Summary Metrics">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <MetricCard
                label="Repository Health"
                icon={HealthIcon}
                accent="emerald"
                value={formatStatusLabel(health?.overallStatus)}
                badge={<StatusBadge status={health?.overallStatus} />}
                helper={`${healthyIndicatorCount} of 7 indicators healthy`}
              />
              <MetricCard
                label="Total Files"
                icon={LayersIcon}
                accent="blue"
                value={formatNumber(tree?.totalFiles)}
                rawNumericValue={tree?.totalFiles}
                numericFormatter={formatNumber}
                helper={`${formatNumber(tree?.totalDirectories)} directories`}
              />
              <MetricCard
                label="Source Files"
                icon={OverviewIcon}
                accent="indigo"
                value={formatNumber(tree?.sourceFiles)}
                rawNumericValue={tree?.sourceFiles}
                numericFormatter={formatNumber}
                helper={`${languageCount} recognized language(s)`}
              />
              <MetricCard
                label="Commits (90d)"
                icon={ActivityIcon}
                accent="cyan"
                value={
                  activity?.status === "completed"
                    ? formatNumber(activity.commitCount)
                    : "Unavailable"
                }
                rawNumericValue={
                  activity?.status === "completed"
                    ? activity.commitCount
                    : undefined
                }
                numericFormatter={formatNumber}
                helper={
                  activity?.status === "completed"
                    ? `${formatNumber(activity.contributorCount)} contributor(s)`
                    : "Commit history unavailable"
                }
              />
              <MetricCard
                label="Anomalies Detected"
                icon={AnomalyIcon}
                accent="amber"
                value={formatNumber(anomalies?.anomalyCount)}
                rawNumericValue={anomalies?.anomalyCount}
                numericFormatter={formatNumber}
                helper={`${formatNumber(anomalies?.analyzedGroups)} language group(s)`}
              />
              <MetricCard
                label="Analyzed LOC"
                icon={CodeMetricsIcon}
                accent="indigo"
                value={
                  metrics?.summary?.totalLines !== undefined
                    ? formatNumber(metrics.summary.totalLines)
                    : "Unavailable"
                }
                rawNumericValue={metrics?.summary?.totalLines}
                numericFormatter={formatNumber}
                helper={
                  metrics?.status
                    ? `Status: ${formatStatusLabel(metrics.status)}`
                    : "Bounded source metrics"
                }
              />
            </div>
          </section>

          {/* Six Analysis Module Cards */}
          <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900">
                  Analysis Modules
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  Select any module to inspect detailed breakdowns, charts, and
                  methodology evidence.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {summarySections.map((section) => {
                const Icon = section.icon;
                const tone =
                  MODULE_ACCENTS[section.accent] || MODULE_ACCENTS.blue;

                return (
                  <article
                    key={section.id}
                    className={`cp-card-interactive group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs ${tone.hoverBorder}`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${tone.iconWrap}`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">
                            {section.title}
                          </h3>
                        </div>
                        {section.badge}
                      </div>

                      <p className="tabular-nums mt-4 text-2xl font-bold tracking-tight text-slate-900">
                        {section.primaryNode}
                      </p>

                      <p className="mt-2 text-xs leading-5 text-slate-500">
                        {section.secondaryText}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => onNavigate(section.path)}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-blue-600 ${tone.link}`}
                      >
                        <span>Inspect {section.title}</span>
                        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Repository Activity Preview */}
          <ActivityTimelineChart
            activity={activity}
            title="Repository Activity Preview"
            subtitle={`Rolling ${activity?.analysisPeriodDays || 90}-day commit cadence grouped by UTC day.`}
            compact
            onInspectFull={() => onNavigate("/activity")}
          />

          {/* Actionable Recommendations */}
          {Array.isArray(health?.recommendations) &&
            health.recommendations.length > 0 && (
              <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-slate-900">
                      Actionable Recommendations
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Prioritized guidance derived directly from health
                      indicators and anomaly results.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate("/health")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
                  >
                    <span>View all in Repository Health</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {health.recommendations.map((rec) => {
                    const target = getRecommendationTarget(rec);
                    return (
                      <article
                        key={rec.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-slate-300 hover:bg-white"
                      >
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-2">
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
                            <span className="font-semibold text-slate-700">
                              Observed:
                            </span>{" "}
                            {rec.reason}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-slate-600">
                            <span className="font-semibold text-slate-700">
                              Next step:
                            </span>{" "}
                            {rec.action}
                          </p>
                        </div>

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
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
        </>
      )}
    </div>
  );
}

export default DashboardPage;
