import { useState } from "react";
import EmptyAnalysisState from "../components/EmptyAnalysisState";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import {
  buildDailyCommitTimeline,
  calculateBarHeightPx,
} from "../utils/activityTimeline";
import { formatDateTime, formatNumber } from "../utils/formatters";

const BAR_MAX_HEIGHT_PX = 128;

function ActivityPage({ analysis, onNavigate }) {
  const [timelineMode, setTimelineMode] = useState("full");
  const [hoveredDay, setHoveredDay] = useState(null);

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
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-amber-900">
            Activity Data Unavailable
          </h2>
          <StatusBadge status="unavailable" />
        </div>
        <p className="mt-2 text-sm leading-6 text-amber-800">
          {activity?.explanation ||
            "GitHub commit history could not be retrieved for this repository. Other repository analysis sections remain available."}
        </p>
      </section>
    );
  }

  const {
    fullTimeline,
    activeDays,
    activeDaysCount,
    maxDailyCount,
  } = buildDailyCommitTimeline(
    activity.commitsByDay,
    activity.analysisPeriodDays
  );

  const displayedDays = timelineMode === "active" ? activeDays : fullTimeline;
  const midTick = Math.ceil(maxDailyCount / 2);

  const contributors = Array.isArray(activity.contributors)
    ? activity.contributors
    : [];

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={`Commits (${activity.analysisPeriodDays}d)`}
          value={formatNumber(activity.commitCount)}
          helper="Commits within the rolling analysis window"
        />
        <MetricCard
          label="Contributors"
          value={formatNumber(activity.contributorCount)}
          helper="Unique GitHub author logins observed"
        />
        <MetricCard
          label="Commits Per Day"
          value={activity.commitsPerDay ?? "Unavailable"}
          helper={`Averaged over ${activity.analysisPeriodDays} days`}
        />
        <MetricCard
          label="Commits Per Week"
          value={activity.commitsPerWeek ?? "Unavailable"}
          helper="Weekly average within the analysis period"
        />
      </section>

      {/* Activity Status & Latest Commit */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Activity Classification
            </h2>
            <StatusBadge status={activity.activityStatus} />
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            {activity.explanation}
          </p>
          <p className="mt-3 text-xs text-slate-500">
            {activity.daysSinceLastCommit === null
              ? "No commits detected during the 90-day analysis window."
              : `Latest commit recorded ${activity.daysSinceLastCommit} day(s) ago.`}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">Latest Commit</h2>
          {activity.latestCommit ? (
            <div className="mt-3 space-y-2">
              <p className="text-sm font-semibold text-slate-900">
                {activity.latestCommit.authorName || "Unknown"}
              </p>
              <p className="text-xs text-slate-500">
                GitHub user: @{activity.latestCommit.author || "Unavailable"}
              </p>
              <p className="text-xs text-slate-500">
                Timestamp: {formatDateTime(activity.latestCommit.date)}
              </p>
              <a
                href={activity.latestCommit.url}
                target="_blank"
                rel="noreferrer"
                className="inline-block pt-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Inspect Commit on GitHub →
              </a>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              No recent commits found within the rolling{" "}
              {activity.analysisPeriodDays}-day period.
            </p>
          )}
        </article>
      </section>

      {/* Daily Commit Activity Bar Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Daily Commit Timeline
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Commit frequency grouped by UTC day over the{" "}
              {activity.analysisPeriodDays}-day analysis window.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {activeDaysCount} active day(s)
            </span>

            {activeDaysCount > 0 && (
              <div
                className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs"
                role="group"
                aria-label="Timeline display mode"
              >
                <button
                  type="button"
                  onClick={() => setTimelineMode("full")}
                  aria-pressed={timelineMode === "full"}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    timelineMode === "full"
                      ? "bg-white text-blue-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Full {activity.analysisPeriodDays}d
                </button>
                <button
                  type="button"
                  onClick={() => setTimelineMode("active")}
                  aria-pressed={timelineMode === "active"}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    timelineMode === "active"
                      ? "bg-white text-blue-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Active Days ({activeDaysCount})
                </button>
              </div>
            )}
          </div>
        </div>

        {displayedDays.length > 0 ? (
          <div className="mt-5">
            {/* Hover / Focus Status Readout */}
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" />
                  Active commit day
                </span>
                {timelineMode === "full" && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1 w-2.5 rounded-xs bg-slate-300" />
                    Zero commits
                  </span>
                )}
              </div>

              <span className="font-medium text-slate-700">
                {hoveredDay
                  ? `${hoveredDay.date}: ${hoveredDay.count} commit${hoveredDay.count === 1 ? "" : "s"}`
                  : `Peak: ${maxDailyCount} commit${maxDailyCount === 1 ? "" : "s"}/day`}
              </span>
            </div>

            <div className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
              {/* Y-Axis Scale */}
              <div
                className="flex shrink-0 flex-col justify-between text-right text-[11px] font-medium text-slate-400"
                style={{ height: `${BAR_MAX_HEIGHT_PX + 20}px` }}
                aria-hidden="true"
              >
                <span>{maxDailyCount}</span>
                <span>{midTick > 0 && midTick < maxDailyCount ? midTick : ""}</span>
                <span>0</span>
              </div>

              {/* Plot Area */}
              <div className="min-w-0 flex-1 overflow-x-auto">
                <div
                  className="flex items-end gap-1 border-b border-slate-200 px-1 pb-1"
                  style={{
                    height: `${BAR_MAX_HEIGHT_PX + 20}px`,
                    minWidth:
                      timelineMode === "full" && displayedDays.length > 45
                        ? `${displayedDays.length * 7}px`
                        : "100%",
                  }}
                >
                  {displayedDays.map((day) => {
                    const barHeightPx = calculateBarHeightPx(
                      day.count,
                      maxDailyCount,
                      BAR_MAX_HEIGHT_PX
                    );
                    const isActive = day.count > 0;

                    return (
                      <button
                        key={day.date}
                        type="button"
                        onMouseEnter={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        onFocus={() => setHoveredDay(day)}
                        onBlur={() => setHoveredDay(null)}
                        aria-label={`${day.date}: ${day.count} commit${day.count === 1 ? "" : "s"}`}
                        title={`${day.date}: ${day.count} commit${day.count === 1 ? "" : "s"}`}
                        className="group flex h-full flex-1 flex-col items-center justify-end focus-visible:outline-2 focus-visible:outline-blue-600"
                      >
                        {timelineMode === "active" && (
                          <span className="mb-1 text-[10px] font-semibold text-slate-600">
                            {day.count}
                          </span>
                        )}
                        <span
                          className={`block w-full rounded-t transition-colors ${
                            isActive
                              ? "max-w-[28px] bg-blue-600 group-hover:bg-blue-700"
                              : "max-w-[28px] bg-slate-300 group-hover:bg-slate-400"
                          }`}
                          style={{ height: `${barHeightPx}px` }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-2 flex justify-between text-xs text-slate-500">
              <span>{displayedDays[0].date}</span>
              {displayedDays.length > 2 && (
                <span>
                  {displayedDays[Math.floor(displayedDays.length / 2)].date}
                </span>
              )}
              <span>{displayedDays[displayedDays.length - 1].date}</span>
            </div>
          </div>
        ) : (
          <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
            No commits recorded during the last {activity.analysisPeriodDays}{" "}
            days.
          </p>
        )}
      </section>

      {/* Contributors */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Observed GitHub Contributors ({contributors.length})
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Accounts associated with commits retrieved during the analysis window.
        </p>

        {contributors.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {contributors.map((login) => (
              <a
                key={login}
                href={`https://github.com/${encodeURIComponent(login)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                @{login}
              </a>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            No linked GitHub contributor accounts found in the retrieved commits.
          </p>
        )}
      </section>

      {/* Pagination & Completeness */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Commit Retrieval Completeness
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              GitHub REST API commit pagination caps retrieval at 5 pages (500
              commits max).
            </p>
          </div>
          <StatusBadge status={activity.dataCompleteness} />
        </div>

        {activity.pagination && (
          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Pages Fetched</p>
              <p className="mt-1 font-semibold text-slate-900">
                {formatNumber(activity.pagination.pagesFetched)} /{" "}
                {formatNumber(activity.pagination.maxPages)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Maximum Commit Cap</p>
              <p className="mt-1 font-semibold text-slate-900">
                {formatNumber(activity.pagination.maxCommits)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Truncated</p>
              <p className="mt-1 font-semibold text-slate-900">
                {activity.pagination.truncated ? "Yes" : "No"}
              </p>
            </div>
          </div>
        )}

        {activity.pagination?.warning && (
          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            {activity.pagination.warning}
          </p>
        )}
      </section>
    </div>
  );
}

export default ActivityPage;
