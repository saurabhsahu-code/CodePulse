import test from "node:test";
import assert from "node:assert/strict";

import { createApp } from "../server.js";
import { validateGitHubUrl } from "../utils/githubValidator.js";

const startTestServer = async () => {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const address = server.address();
  return {
    server,
    baseUrl: `http://127.0.0.1:${address.port}`,
  };
};

test("githubValidator: accepts valid HTTPS GitHub repository URLs", () => {
  const r1 = validateGitHubUrl("https://github.com/facebook/react");
  assert.equal(r1.valid, true);
  assert.equal(r1.owner, "facebook");
  assert.equal(r1.repository, "react");

  const r2 = validateGitHubUrl("  https://github.com/saurabhsahu-code/CodePulse.git  ");
  assert.equal(r2.valid, true);
  assert.equal(r2.owner, "saurabhsahu-code");
  assert.equal(r2.repository, "CodePulse");
});

test("githubValidator: rejects non-HTTPS, non-GitHub, query/hash, and invalid paths", () => {
  const invalidUrls = [
    "",
    null,
    "http://github.com/facebook/react",
    "https://gitlab.com/facebook/react",
    "https://github.com/facebook",
    "https://github.com/facebook/react/issues",
    "https://github.com/facebook/react?tab=readme",
    "https://github.com/facebook/react#readme",
    "https://user:pass@github.com/facebook/react",
    "https://github.com/-invalid/repo",
    "https://github.com/owner/..",
  ];

  for (const url of invalidUrls) {
    assert.equal(validateGitHubUrl(url).valid, false, `Expected invalid: ${url}`);
  }
});

test("API HTTP integration: GET /api/health, unknown route 404, malformed JSON 400, and security headers", async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get("x-content-type-options"), "nosniff");
    assert.equal(healthRes.headers.get("x-frame-options"), "DENY");
    assert.equal(healthRes.headers.get("x-powered-by"), null);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.success, true);

    const notFoundRes = await fetch(`${baseUrl}/api/nonexistent`);
    assert.equal(notFoundRes.status, 404);
    const notFoundJson = await notFoundRes.json();
    assert.equal(notFoundJson.success, false);

    const malformedRes = await fetch(`${baseUrl}/api/repositories/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    assert.equal(malformedRes.status, 400);
    const malformedJson = await malformedRes.json();
    assert.equal(malformedJson.success, false);
    assert.match(malformedJson.message, /Invalid JSON/i);

    const emptyBodyRes = await fetch(`${baseUrl}/api/repositories/validate`, {
      method: "POST",
    });
    assert.equal(emptyBodyRes.status, 400);
    const emptyBodyJson = await emptyBodyRes.json();
    assert.equal(emptyBodyJson.success, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("API HTTP integration: POST /api/repositories/analyze full pipeline returns metadata, tree, health, activity, anomalies, and metrics", async (t) => {
  const { server, baseUrl } = await startTestServer();
  const originalFetch = globalThis.fetch;
  const sampleJs = Buffer.from("// Header comment\nconst x = 1;\n").toString("base64");

  t.mock.method(globalThis, "fetch", async (url, init) => {
    const urlStr = String(url);
    if (urlStr.startsWith(baseUrl)) {
      return originalFetch(url, init);
    }

    if (urlStr.includes("/repos/octo/demo") && !urlStr.includes("/commits") && !urlStr.includes("/git/")) {
      return {
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          id: 42,
          name: "demo",
          full_name: "octo/demo",
          owner: { login: "octo" },
          description: "Demo repository",
          html_url: "https://github.com/octo/demo",
          private: false,
          stargazers_count: 15,
          forks_count: 3,
          open_issues_count: 2,
          default_branch: "main",
          created_at: "2025-01-01T00:00:00Z",
          updated_at: new Date().toISOString(),
          pushed_at: new Date().toISOString(),
          archived: false,
          disabled: false,
          has_issues: true,
          language: "JavaScript",
        }),
      };
    }

    if (urlStr.includes("/commits")) {
      return {
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => [
          {
            sha: "abc123",
            html_url: "https://github.com/octo/demo/commit/abc123",
            author: { login: "octo" },
            commit: { author: { name: "Octo", date: new Date().toISOString() } },
          },
        ],
      };
    }

    if (urlStr.includes("/git/trees")) {
      return {
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          truncated: false,
          tree: [
            {
              path: "src/index.js",
              type: "blob",
              sha: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
              size: 31,
            },
            {
              path: "README.md",
              type: "blob",
              sha: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
              size: 120,
            },
          ],
        }),
      };
    }

    if (urlStr.includes("/git/blobs/")) {
      return {
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          sha: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
          size: 31,
          encoding: "base64",
          content: sampleJs,
        }),
      };
    }

    if (urlStr.includes("/repos/missing/repo")) {
      return {
        ok: false,
        status: 404,
        headers: new Headers(),
        json: async () => ({ message: "Not Found" }),
      };
    }

    if (urlStr.includes("/repos/limited/repo")) {
      return {
        ok: false,
        status: 429,
        headers: new Headers(),
        json: async () => ({ message: "API rate limit exceeded" }),
      };
    }

    return {
      ok: false,
      status: 404,
      headers: new Headers(),
      json: async () => ({ message: "Not found" }),
    };
  });

  try {
    // 1. Successful full pipeline
    const okRes = await fetch(`${baseUrl}/api/repositories/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repositoryUrl: "https://github.com/octo/demo" }),
    });
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.success, true);
    assert.equal(okJson.data.metadata.fullName, "octo/demo");
    assert.equal(okJson.data.tree.sourceFiles, 1);
    assert.equal(okJson.data.health.overallStatus, "good");
    assert.ok(Array.isArray(okJson.data.health.recommendations));
    assert.equal(okJson.data.activity.status, "completed");
    assert.equal(okJson.data.anomalies.status, "insufficient_data");
    assert.equal(okJson.data.metrics.status, "complete");
    assert.equal(okJson.data.metrics.summary.totalLines, 2);
    assert.equal(okJson.data.metrics.summary.singleLineCommentLines, 1);

    // 2. GitHub 404 propagation
    const missingRes = await fetch(`${baseUrl}/api/repositories/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repositoryUrl: "https://github.com/missing/repo" }),
    });
    assert.equal(missingRes.status, 404);
    const missingJson = await missingRes.json();
    assert.equal(missingJson.success, false);

    // 3. GitHub 429 rate-limit propagation
    const rateRes = await fetch(`${baseUrl}/api/repositories/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repositoryUrl: "https://github.com/limited/repo" }),
    });
    assert.equal(rateRes.status, 429);
    const rateJson = await rateRes.json();
    assert.equal(rateJson.success, false);
    assert.match(rateJson.message, /rate limit/i);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
