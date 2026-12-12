import { useState } from "react";
import {
  buildDailyCommitTimeline,
  calculateBarHeightPx,
} from "../utils/activityTimeline";
import { ActivityIcon, ArrowRightIcon } from "./Icons";

const BAR_MAX_HEIGHT_PX = 132;

function ActivityTimelineChart({
  activity,
  title = "Daily Commit Timeline",
  subtitle,
  compact = false,
  onInspectFull,
}) {
  const [timelineMode, setTimelineMode] = useState("full");
  const [hoveredDay, setHoveredDay] = useState(null);

  if (!activity || activity.status === "unavailable") {
    return (
      <section className="rounded-xl border border-amber-200/90 bg-amber-50/70 p-5 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <ActivityIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-amber-950">{title}</h2>
              <p className="text-xs text-amber-800">
                {activity?.explanation ||
                  "GitHub commit history could not be retrieved for this repository."}
              </p>
            </div>
          </div>
          {onInspectFull && (
            <button
              type="button"
              onClick={onInspectFull}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 hover:underline"
            >
              <span>Activity View</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </section>
    );
  }

  const periodDays = activity.analysisPeriodDays || 90;
  const { fullTimeline, activeDays, activeDaysCount, maxDailyCount } =
    buildDailyCommitTimeline(activity.commitsByDay, periodDays);

  const displayedDays = timelineMode === "active" ? activeDays : fullTimeline;
  const midTick = Math.ceil(maxDailyCount / 2);

  return (
    <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600 ring-1 ring-sky-100">
            <ActivityIcon className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              {subtitle ||
                `Commit frequency grouped by UTC day over the ${periodDays}-day analysis window.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular-nums rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
            {activeDaysCount} active day{activeDaysCount === 1 ? "" : "s"}
          </span>

          {activeDaysCount > 0 && (
            <div
              className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-xs"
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
                Full {periodDays}d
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

          {onInspectFull && (
            <button
              type="button"
              onClick={onInspectFull}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
            >
              <span>Full Activity</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {displayedDays.length > 0 ? (
        <div className="mt-5">
          {/* Legend + Live Hover Readout */}
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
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

            <div className="tabular-nums inline-flex items-center gap-2 rounded-md border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {hoveredDay ? (
                <>
                  <span className="text-slate-500">{hoveredDay.date}:</span>
                  <span className="text-blue-700">
                    {hoveredDay.count} commit
                    {hoveredDay.count === 1 ? "" : "s"}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-slate-500">Peak:</span>
                  <span>
                    {maxDailyCount} commit{maxDailyCount === 1 ? "" : "s"}/day
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Chart Frame */}
          <div
            className={`relative flex gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 ${
              compact ? "p-3 sm:p-4" : "p-4"
            }`}
          >
            {/* Y-Axis Scale */}
            <div
              className="tabular-nums flex shrink-0 flex-col justify-between text-right text-[11px] font-medium text-slate-400"
              style={{ height: `${BAR_MAX_HEIGHT_PX + 24}px` }}
              aria-hidden="true"
            >
              <span>{maxDailyCount}</span>
              <span>
                {midTick > 0 && midTick < maxDailyCount ? midTick : ""}
              </span>
              <span>0</span>
            </div>

            {/* Plot Area */}
            <div className="relative min-w-0 flex-1 overflow-x-auto">
              {/* Subtle horizontal reference gridlines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 flex flex-col justify-between"
                style={{ height: `${BAR_MAX_HEIGHT_PX + 24}px` }}
              >
                <div className="border-t border-dashed border-slate-200/80" />
                <div className="border-t border-dashed border-slate-200/70" />
                <div className="border-t border-slate-200" />
              </div>

              <div
                className="relative flex items-end gap-1 px-1 pb-0.5"
                style={{
                  height: `${BAR_MAX_HEIGHT_PX + 24}px`,
                  minWidth:
                    timelineMode === "full" && displayedDays.length > 45
                      ? `${displayedDays.length * 7}px`
                      : "100%",
                }}
              >
                {displayedDays.map((day, index) => {
                  const barHeightPx = calculateBarHeightPx(
                    day.count,
                    maxDailyCount,
                    BAR_MAX_HEIGHT_PX
                  );
                  const isActive = day.count > 0;
                  const isHovered = hoveredDay?.date === day.date;

                  return (
                    <button
                      key={day.date}
                      type="button"
                      onMouseEnter={() => setHoveredDay(day)}
                      onMouseLeave={() => setHoveredDay(null)}
                      onFocus={() => setHoveredDay(day)}
                      onBlur={() => setHoveredDay(null)}
                      aria-label={`${day.date}: ${day.count} commit${day.count === 1 ? "" : "s"}`}
                      className="group relative flex h-full flex-1 flex-col items-center justify-end focus-visible:outline-2 focus-visible:outline-blue-600"
                    >
                      {isHovered && (
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute -top-1 z-20 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white shadow-md"
                        >
                          {day.date} · {day.count}
                        </span>
                      )}

                      {timelineMode === "active" && (
                        <span className="tabular-nums mb-1 text-[10px] font-semibold text-slate-600">
                          {day.count}
                        </span>
                      )}

                      <span
                        className={`cp-bar-enter block w-full max-w-[26px] rounded-t-sm transition-colors duration-150 ${
                          isActive
                            ? isHovered
                              ? "bg-indigo-600"
                              : "bg-blue-600 group-hover:bg-indigo-600"
                            : "bg-slate-300/90 group-hover:bg-slate-400"
                        }`}
                        style={{
                          height: `${barHeightPx}px`,
                          animationDelay: `${Math.min(index * 4, 180)}ms`,
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* X-Axis Date Labels */}
          <div className="tabular-nums mt-2.5 flex justify-between text-[11px] font-medium text-slate-500">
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
        <p className="mt-4 rounded-lg border border-slate-200/70 bg-slate-50 p-4 text-sm text-slate-500">
          No commits recorded during the last {periodDays} days.
        </p>
      )}
    </section>
  );
}

export default ActivityTimelineChart;
