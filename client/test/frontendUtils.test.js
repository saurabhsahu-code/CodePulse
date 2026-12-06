import test from "node:test";
import assert from "node:assert/strict";

import { ROUTES, matchRoute, normalizePathname } from "../src/utils/routes.js";
import { validateGitHubRepoUrl } from "../src/utils/githubUrl.js";
import {
  formatBytes,
  formatDateTime,
  formatNumber,
  formatPercent,
  formatStatusLabel,
} from "../src/utils/formatters.js";
import {
  analyzeRepositoryRequest,
  checkBackendHealth,
} from "../src/utils/api.js";
import {
  buildDailyCommitTimeline,
  calculateBarHeightPx,
} from "../src/utils/activityTimeline.js";

test("frontend routes: normalizes paths, matches all defined routes and aliases, and flags unknown routes as 404", () => {
  assert.equal(normalizePathname(""), "/");
  assert.equal(normalizePathname("/health/"), "/health");
  assert.equal(normalizePathname("/Overview?x=1#top"), "/overview");

  for (const route of ROUTES) {
    const matched = matchRoute(route.path);
    assert.equal(matched.isNotFound, false);
    assert.equal(matched.route.id, route.id);
  }

  assert.equal(matchRoute("/dashboard").route.id, "dashboard");
  assert.equal(matchRoute("/recommendations").route.id, "health");
  assert.equal(matchRoute("/docs").route.id, "about");

  const missing = matchRoute("/does-not-exist");
  assert.equal(missing.isNotFound, true);
  assert.equal(missing.route, null);
});

test("frontend githubUrl: validates public GitHub HTTPS URLs consistently", () => {
  const ok = validateGitHubRepoUrl("https://github.com/facebook/react");
  assert.equal(ok.valid, true);
  assert.equal(ok.owner, "facebook");
  assert.equal(ok.repository, "react");

  assert.equal(validateGitHubRepoUrl("").valid, false);
  assert.equal(validateGitHubRepoUrl("http://github.com/facebook/react").valid, false);
  assert.equal(validateGitHubRepoUrl("https://github.com/facebook").valid, false);
  assert.equal(validateGitHubRepoUrl("https://github.com/facebook/react/pulls").valid, false);
});

test("frontend formatters: never turn null or missing numeric metrics into zero", () => {
  assert.equal(formatNumber(null), "Unavailable");
  assert.equal(formatNumber(undefined), "Unavailable");
  assert.equal(formatNumber(0), "0");
  assert.equal(formatNumber(1250), (1250).toLocaleString());

  assert.equal(formatPercent(null), "Unavailable");
  assert.equal(formatPercent(0), "0%");
  assert.equal(formatPercent(24.5), "24.5%");

  assert.equal(formatBytes(null), "Unavailable");
  assert.equal(formatBytes(-1), "Unavailable");
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(2048), "2.00 KB");

  assert.equal(formatDateTime(null), "Unavailable");
  assert.equal(formatDateTime("not-a-date"), "Unavailable");

  assert.equal(formatStatusLabel("partial_support"), "PARTIAL SUPPORT");
  assert.equal(formatStatusLabel(null), "UNKNOWN");
});

test("frontend api: handles successful responses and surfaces backend error messages", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    if (String(url).endsWith("/api/health")) {
      return {
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          success: true,
          message: "CodePulse API is running",
        }),
      };
    }

    if (String(url).endsWith("/api/repositories/analyze")) {
      return {
        ok: false,
        status: 429,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          success: false,
          message: "GitHub API rate limit exceeded.",
        }),
      };
    }

    return {
      ok: false,
      status: 500,
      headers: new Headers(),
    };
  });

  const health = await checkBackendHealth();
  assert.equal(health.success, true);

  await assert.rejects(
    () => analyzeRepositoryRequest("https://github.com/facebook/react"),
    /GitHub API rate limit exceeded/i
  );
});

test("frontend activityTimeline: fills zero-commit days across 90-day window and calculates non-zero pixel bar heights", () => {
  const refDate = new Date("2026-12-06T12:00:00Z");
  const commitsByDay = {
    "2026-11-20": 3,
    "2026-12-01": 1,
    "2026-12-06": 5,
  };

  const timeline = buildDailyCommitTimeline(commitsByDay, 90, refDate);

  assert.equal(timeline.activeDaysCount, 3);
  assert.equal(timeline.totalCommits, 9);
  assert.equal(timeline.maxDailyCount, 5);
  assert.equal(timeline.fullTimeline.length, 90);
  assert.equal(timeline.fullTimeline[timeline.fullTimeline.length - 1].date, "2026-12-06");
  assert.equal(timeline.fullTimeline[timeline.fullTimeline.length - 1].count, 5);

  const zeroEntry = timeline.fullTimeline.find((d) => d.date === "2026-12-02");
  assert.equal(zeroEntry.count, 0);

  // Active day bars always render at >= 10px and scale up to maxBarHeightPx
  assert.equal(calculateBarHeightPx(5, 5, 128), 128);
  assert.ok(calculateBarHeightPx(1, 5, 128) >= 10);
  // Zero-commit day renders a 3px baseline tick
  assert.equal(calculateBarHeightPx(0, 5, 128), 3);
});

test("frontend activityTimeline: handles empty commitsByDay cleanly", () => {
  const empty = buildDailyCommitTimeline({}, 90, new Date("2026-12-06T12:00:00Z"));
  assert.equal(empty.activeDaysCount, 0);
  assert.equal(empty.fullTimeline.length, 0);
  assert.equal(empty.activeDays.length, 0);
});
