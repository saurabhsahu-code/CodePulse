import test from "node:test";
import assert from "node:assert/strict";

import { analyzeRepositoryActivity } from "../utils/activityAnalyzer.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const FIXED_NOW = new Date("2026-12-01T12:00:00Z");

const daysBefore = (days) =>
  new Date(FIXED_NOW.getTime() - days * DAY_MS).toISOString();

test("activityAnalyzer: classifies active, moderate, low, and inactive repositories", () => {
  const active = analyzeRepositoryActivity(
    [{ sha: "1", url: "u", author: "alice", authorName: "Alice", date: daysBefore(2) }],
    { now: FIXED_NOW }
  );
  assert.equal(active.activityStatus, "active");
  assert.equal(active.daysSinceLastCommit, 2);

  const moderate = analyzeRepositoryActivity(
    [{ sha: "1", url: "u", author: "alice", authorName: "Alice", date: daysBefore(15) }],
    { now: FIXED_NOW }
  );
  assert.equal(moderate.activityStatus, "moderate");

  const low = analyzeRepositoryActivity(
    [{ sha: "1", url: "u", author: "alice", authorName: "Alice", date: daysBefore(45) }],
    { now: FIXED_NOW }
  );
  assert.equal(low.activityStatus, "low");

  const inactive = analyzeRepositoryActivity([], { now: FIXED_NOW });
  assert.equal(inactive.activityStatus, "inactive");
  assert.equal(inactive.commitCount, 0);
  assert.equal(inactive.latestCommit, null);
});

test("activityAnalyzer: filters out commits outside 90-day window, invalid dates, and future commits", () => {
  const commits = [
    { sha: "recent", url: "u1", author: "alice", authorName: "Alice", date: daysBefore(5) },
    { sha: "same-day", url: "u2", author: null, authorName: "Bob", date: daysBefore(5) },
    { sha: "too-old", url: "u3", author: "old", authorName: "Old", date: daysBefore(95) },
    { sha: "future", url: "u4", author: "fut", authorName: "Fut", date: new Date(FIXED_NOW.getTime() + DAY_MS).toISOString() },
    { sha: "bad-date", url: "u5", author: "bad", authorName: "Bad", date: "not-a-date" },
  ];

  const result = analyzeRepositoryActivity(commits, {
    now: FIXED_NOW,
    pagination: { status: "complete", pagesFetched: 1, maxPages: 5, maxCommits: 500, isComplete: true, truncated: false, warning: null },
  });

  assert.equal(result.commitCount, 2);
  // Only non-null GitHub logins are counted as unique contributors
  assert.equal(result.contributorCount, 1);
  assert.deepEqual(result.contributors, ["alice"]);
  assert.equal(result.dataCompleteness, "complete");
  const expectedDay = daysBefore(5).slice(0, 10);
  assert.equal(result.commitsByDay[expectedDay], 2);
});
