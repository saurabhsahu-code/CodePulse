import ActivityTimelineChart from "../components/ActivityTimelineChart";
import EmptyAnalysisState from "../components/EmptyAnalysisState";
import {
  ActivityIcon,
  ClockIcon,
  ExternalLinkIcon,
  GitCommitIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "../components/Icons";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import { formatDateTime, formatNumber } from "../utils/formatters";

function ActivityPage({ analysis, onNavigate }) {
  if (!analysis) {
    return (
      <EmptyAnalysisState
        title="Repository Activity Unavailable"
        description="Analyze a public GitHub repository first to view rolling 90-day commit frequency, contributor counts, latest commit details, and pagination completeness."
        onNavigateDashboard={() => onNavigate("/")}
      />
    );
  }

  const activity = analysis.activity;

  if (!activity || activity.status === "unavailable") {
    return (
      <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <ActivityIcon className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-bold text-amber-950">
              Activity Data Unavailable
            </h2>
          </div>
          <StatusBadge status="unavailable" />
        </div>
        <p className="mt-3 text-sm leading-6 text-amber-900">
          {activity?.explanation ||
            "GitHub commit history could not be retrieved for this repository. Other repository analysis sections remain available."}
        </p>
      </section>
    );
  }

  const contributors = Array.isArray(activity.contributors)
    ? activity.contributors
    : [];

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={`Commits (${activity.analysisPeriodDays}d)`}
          icon={GitCommitIcon}
          accent="blue"
          value={formatNumber(activity.commitCount)}
          rawNumericValue={activity.commitCount}
          numericFormatter={formatNumber}
          helper="Commits within the rolling analysis window"
        />
        <MetricCard
          label="Contributors"
          icon={UsersIcon}
          accent="indigo"
          value={formatNumber(activity.contributorCount)}
          rawNumericValue={activity.contributorCount}
          numericFormatter={formatNumber}
          helper="Unique GitHub author logins observed"
        />
        <MetricCard
          label="Commits Per Day"
          icon={ActivityIcon}
          accent="cyan"
          value={activity.commitsPerDay ?? "Unavailable"}
          rawNumericValue={
            typeof activity.commitsPerDay === "number"
              ? activity.commitsPerDay
              : undefined
          }
          numericFormatter={(n) => String(n)}
          helper={`Averaged over ${activity.analysisPeriodDays} days`}
        />
        <MetricCard
          label="Commits Per Week"
          icon={ClockIcon}
          accent="emerald"
          value={activity.commitsPerWeek ?? "Unavailable"}
          rawNumericValue={
            typeof activity.commitsPerWeek === "number"
              ? activity.commitsPerWeek
              : undefined
          }
          numericFormatter={(n) => String(n)}
          helper="Weekly average within the analysis period"
        />
      </section>

      {/* Activity Status & Latest Commit */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Activity Classification
            </h2>
            <StatusBadge status={activity.activityStatus} />
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            {activity.explanation}
          </p>
          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs font-medium text-slate-600">
            {activity.daysSinceLastCommit === null
              ? "No commits detected during the 90-day analysis window."
              : `Latest commit recorded ${activity.daysSinceLastCommit} day(s) ago.`}
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Latest Commit
            </h2>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-blue-100">
              <GitCommitIcon className="h-4 w-4" />
            </span>
          </div>

          {activity.latestCommit ? (
            <div className="mt-3 space-y-2.5">
              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                <p className="text-sm font-bold text-slate-900">
                  {activity.latestCommit.authorName || "Unknown"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  GitHub user:{" "}
                  <span className="font-mono font-semibold text-slate-700">
                    @{activity.latestCommit.author || "Unavailable"}
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Timestamp: {formatDateTime(activity.latestCommit.date)}
                </p>
              </div>
              <a
                href={activity.latestCommit.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
              >
                <span>Inspect Commit on GitHub</span>
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            <p className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-500">
              No recent commits found within the rolling{" "}
              {activity.analysisPeriodDays}-day period.
            </p>
          )}
        </article>
      </section>

      {/* Daily Commit Activity Bar Chart */}
      <ActivityTimelineChart activity={activity} />

      {/* Contributors */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Observed GitHub Contributors ({contributors.length})
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Accounts associated with commits retrieved during the analysis
              window.
            </p>
          </div>
        </div>

        {contributors.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {contributors.map((login) => (
              <a
                key={login}
                href={`https://github.com/${encodeURIComponent(login)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 py-1 pr-3 pl-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold uppercase text-blue-700">
                  {login.slice(0, 1)}
                </span>
                <span>@{login}</span>
              </a>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-500">
            No linked GitHub contributor accounts found in the retrieved
            commits.
          </p>
        )}
      </section>

      {/* Pagination & Completeness */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 ring-1 ring-slate-200">
              <ShieldCheckIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Commit Retrieval Completeness
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                GitHub REST API commit pagination caps retrieval at 5 pages (500
                commits max).
              </p>
            </div>
          </div>
          <StatusBadge status={activity.dataCompleteness} />
        </div>

        {activity.pagination && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
              <p className="text-xs font-medium text-slate-500">
                Pages Fetched
              </p>
              <p className="tabular-nums mt-1 text-base font-bold text-slate-900">
                {formatNumber(activity.pagination.pagesFetched)} /{" "}
                {formatNumber(activity.pagination.maxPages)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
              <p className="text-xs font-medium text-slate-500">
                Maximum Commit Cap
              </p>
              <p className="tabular-nums mt-1 text-base font-bold text-slate-900">
                {formatNumber(activity.pagination.maxCommits)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
              <p className="text-xs font-medium text-slate-500">Truncated</p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {activity.pagination.truncated ? "Yes" : "No"}
              </p>
            </div>
          </div>
        )}

        {activity.pagination?.warning && (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
            {activity.pagination.warning}
          </p>
        )}
      </section>
    </div>
  );
}

export default ActivityPage;
