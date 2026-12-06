import test from "node:test";
import assert from "node:assert/strict";

import { analyzeFileSizeAnomalies } from "../utils/anomalyAnalyzer.js";

test("anomalyAnalyzer: returns insufficient_data when all language groups have fewer than 8 files", () => {
  const files = Array.from({ length: 7 }, (_, idx) => ({
    path: `src/file${idx}.js`,
    language: "JavaScript",
    size: 1000 + idx * 100,
  }));

  const result = analyzeFileSizeAnomalies(files);

  assert.equal(result.status, "insufficient_data");
  assert.equal(result.analyzedGroups, 0);
  assert.equal(result.skippedGroups, 1);
  assert.equal(result.anomalyCount, 0);
  assert.deepEqual(result.anomalies, []);
  assert.equal(result.skippedLanguages.length, 1);
  assert.equal(result.skippedLanguages[0].language, "JavaScript");
  assert.equal(result.skippedLanguages[0].sampleSize, 7);
});

test("anomalyAnalyzer: analyzes language group once minimum sample size of 8 is reached and detects statistical outlier", () => {
  const normalFiles = Array.from({ length: 8 }, (_, idx) => ({
    path: `src/mod${idx}.js`,
    language: "JavaScript",
    size: 1200 + idx * 50,
  }));

  const outlier = {
    path: "src/bundle.generated.js",
    language: "JavaScript",
    size: 450000,
  };

  const result = analyzeFileSizeAnomalies([...normalFiles, outlier]);

  assert.equal(result.status, "completed");
  assert.equal(result.analyzedGroups, 1);
  assert.equal(result.skippedGroups, 0);
  assert.equal(result.anomalyCount, 1);
  assert.equal(result.anomalies[0].path, "src/bundle.generated.js");
  assert.equal(result.anomalies[0].language, "JavaScript");
  assert.equal(result.anomalies[0].severity, "high");
  assert.ok(result.anomalies[0].thresholdRatio > 2);
  assert.match(result.anomalies[0].recommendation, /inspect/i);
});

test("anomalyAnalyzer: evaluates independent thresholds per programming language", () => {
  const jsFiles = Array.from({ length: 8 }, (_, idx) => ({
    path: `src/a${idx}.js`,
    language: "JavaScript",
    size: 1000 + idx * 100,
  }));

  const pyFiles = Array.from({ length: 8 }, (_, idx) => ({
    path: `app/b${idx}.py`,
    language: "Python",
    size: 40000 + idx * 1000,
  }));

  const smallGroupGo = [
    { path: "cmd/main.go", language: "Go", size: 500000 },
  ];

  const result = analyzeFileSizeAnomalies([
    ...jsFiles,
    ...pyFiles,
    ...smallGroupGo,
  ]);

  assert.equal(result.status, "completed");
  assert.equal(result.analyzedGroups, 2);
  assert.equal(result.skippedGroups, 1);
  assert.ok(result.thresholdsByLanguage.JavaScript);
  assert.ok(result.thresholdsByLanguage.Python);
  assert.equal(result.thresholdsByLanguage.Go, undefined);
  // Go file was in a 1-file group and must NOT trigger a false positive
  assert.equal(result.anomalyCount, 0);
});

test("anomalyAnalyzer: filters out invalid or missing file sizes safely", () => {
  const result = analyzeFileSizeAnomalies([
    null,
    { path: "", language: "JavaScript", size: 100 },
    { path: "src/bad1.js", language: "JavaScript", size: -5 },
    { path: "src/bad2.js", language: "JavaScript", size: null },
    { path: "src/bad3.js", language: "JavaScript", size: Number.NaN },
  ]);

  assert.equal(result.status, "insufficient_data");
  assert.equal(result.sampleSize, 0);
  assert.equal(result.anomalyCount, 0);
});

test("anomalyAnalyzer: notes truncated tree caveat in explanation when treeTruncated is true", () => {
  const files = Array.from({ length: 8 }, (_, idx) => ({
    path: `src/f${idx}.ts`,
    language: "TypeScript",
    size: 1000 + idx * 100,
  }));

  const result = analyzeFileSizeAnomalies(files, { treeTruncated: true });

  assert.equal(result.status, "completed");
  assert.match(result.explanation, /truncated by GitHub/i);
});
