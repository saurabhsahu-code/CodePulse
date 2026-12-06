const DAY_MS = 24 * 60 * 60 * 1000;

const toUtcDateKey = (date) => date.toISOString().slice(0, 10);

const parseUtcDateKey = (dateKey) => {
  if (typeof dateKey !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return null;
  }

  const parsed = new Date(`${dateKey}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Builds an ordered daily commit timeline from `activity.commitsByDay`,
 * filling zero-commit days across the rolling analysis period so gaps
 * and bursts are rendered accurately.
 */
export const buildDailyCommitTimeline = (
  commitsByDay = {},
  periodDays = 90,
  referenceDate = new Date()
) => {
  const safePeriodDays =
    Number.isFinite(periodDays) && periodDays > 0 ? Math.floor(periodDays) : 90;

  const activeMap = new Map();
  if (commitsByDay && typeof commitsByDay === "object") {
    for (const [dateKey, rawCount] of Object.entries(commitsByDay)) {
      const parsedDate = parseUtcDateKey(dateKey);
      const count =
        Number.isFinite(rawCount) && rawCount > 0 ? Math.floor(rawCount) : 0;
      if (parsedDate && count > 0) {
        activeMap.set(dateKey, count);
      }
    }
  }

  const activeEntries = Array.from(activeMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (activeEntries.length === 0) {
    return {
      fullTimeline: [],
      activeDays: [],
      activeDaysCount: 0,
      totalCommits: 0,
      maxDailyCount: 0,
    };
  }

  const refUtc = new Date(`${toUtcDateKey(referenceDate)}T00:00:00.000Z`);
  let startMs = refUtc.getTime() - (safePeriodDays - 1) * DAY_MS;
  let endMs = refUtc.getTime();

  const earliestActive = parseUtcDateKey(activeEntries[0].date).getTime();
  const latestActive = parseUtcDateKey(
    activeEntries[activeEntries.length - 1].date
  ).getTime();

  if (earliestActive < startMs) {
    startMs = earliestActive;
  }
  if (latestActive > endMs) {
    endMs = latestActive;
  }

  const fullTimeline = [];
  let maxDailyCount = 0;
  let totalCommits = 0;

  for (let ms = startMs; ms <= endMs; ms += DAY_MS) {
    const dateKey = toUtcDateKey(new Date(ms));
    const count = activeMap.get(dateKey) ?? 0;
    if (count > maxDailyCount) {
      maxDailyCount = count;
    }
    totalCommits += count;
    fullTimeline.push({ date: dateKey, count });
  }

  return {
    fullTimeline,
    activeDays: activeEntries,
    activeDaysCount: activeEntries.length,
    totalCommits,
    maxDailyCount,
  };
};

/**
 * Computes bar height in pixels for a daily commit entry inside a fixed-height plot area.
 */
export const calculateBarHeightPx = (count, maxDailyCount, maxBarHeightPx = 128) => {
  if (!Number.isFinite(count) || count <= 0) {
    return 3; // Clear baseline tick for zero-commit days
  }

  if (!Number.isFinite(maxDailyCount) || maxDailyCount <= 0) {
    return 8;
  }

  return Math.max(10, Math.round((count / maxDailyCount) * maxBarHeightPx));
};
