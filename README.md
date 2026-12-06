# CodePulse

**Repository Health Monitoring and Explainable Anomaly Detection**

CodePulse is a full-stack web-based GitHub repository analysis platform that helps developers and engineering teams inspect repository structure, maintainability indicators, physical source-code metrics, language-aware comment metrics, recent commit activity, and statistical file-size anomalies through a transparent, explainable dashboard.

---

## 1. Objectives

- Analyze public GitHub repositories without requiring opaque or arbitrary percentage health scores.
- Present seven transparent repository health indicators paired with evidence-based recommendations.
- Detect statistically unusual source file sizes using language-specific log-transformed Interquartile Range (IQR) analysis.
- Measure bounded physical lines of code (LOC), blank lines, and non-blank lines with explicit completeness reporting.
- Measure single-line comments, block/multiline comments, total unique comment lines, and comment density using language-aware lexical state machines.
- Track rolling 90-day commit frequency, contributor participation, and pagination completeness.
- Provide understandable explanations and explicit analytical limitations across every view.

---

## 2. Implemented Features

### Backend Analysis Pipeline (`server/`)
- **GitHub URL Validation:** Strictly validates public `https://github.com/<owner>/<repo>` URLs (supporting optional `.git` suffix while rejecting non-HTTPS schemes, query strings, hashes, credentials, and invalid paths).
- **GitHub REST API Integration:** Retrieves repository metadata, recursive Git file trees, bounded file blobs via SHA deduplication, and paginated 90-day commit history with timeout, network-error, and primary/secondary rate-limit handling.
- **File-Tree Classification:** Excludes generated/dependency directories (`node_modules`, `.git`, `dist`, `build`, `coverage`, `.next`, `.nuxt`, `.venv`, `venv`, `__pycache__`, `vendor`), classifies recognized source files across 35+ extensions, detects README files, and detects truncated tree responses.
- **Transparent Health Indicators & Recommendations:** Evaluates 7 indicators (`maintenance`, `repositoryStatus`, `issueTracking`, `openWorkItems`, `documentation`, `codebase`, `analysisCompleteness`) with rule-based recommendations generated directly from detected conditions.
- **File-Size Anomaly Detection:** Applies language-specific log-transformed IQR (`ln(1 + size)`, minimum 8 files per language group, `Upper Fence = Q3 + 1.5 × IQR`) and reports severity (`moderate` / `high`), threshold ratio, skipped language groups, and investigation guidance.
- **Bounded Source-Code Metrics:** Collects up to 50 files (max 256 KB each, concurrency 4, per-file 6s timeout, global 20s timeout), validates canonical Base64, skips binary files, deduplicates by Git Blob SHA, and reports completeness (`complete`, `limit_reached`, `partial`, `no_source_files`, `unavailable`).
- **Language-Aware Comment Metrics:** Runs deterministic lexical scanners across 18 supported languages (`JavaScript`, `TypeScript`, `Python`, `Java`, `C`, `C++`, `C/C++ Header`, `C#`, `Go`, `Rust`, `Swift`, `Kotlin`, `Dart`, `Scala`, `SQL`, `CSS`, `SCSS`, `HTML`), accounting for string literals, escapes, template literals, C# interpolation, Python f-strings & docstrings, raw strings, SQL dollar-quoting, and nested block comments. Conservatively classifies mixed/ambiguous formats (`.jsx`, `.tsx`, `Vue`, `Svelte`, `Shell`, `Ruby`, `PHP`, `PowerShell`, `Batch`, `Elixir`, `Haskell`, `Lua`, `R`, `Julia`, `Sass`) as `unsupported` and supports `partial_support` aggregation when supported and unsupported files share a language.
- **Fault Isolation & HTTP Hardening:** Isolates metrics and anomaly execution so unexpected errors never fail core repository analysis, disables `X-Powered-By`, sets `X-Content-Type-Options`, `X-Frame-Options`, and `Referrer-Policy` headers, limits JSON payloads to 32 KB, and returns structured JSON for malformed JSON and unknown `/api/*` routes.

### Frontend Multi-View Dashboard (`client/`)
- **Client-Side Routing:** Supports direct URLs, browser refresh, back/forward navigation (`History API`), active sidebar states, mobile slide-over drawer navigation, and a dedicated 404 Not Found view:
  - `/` — **Dashboard**: Repository URL input, validation, quick-fill public repo examples, cancellation & re-analyze controls, module summary cards, and top recommendations.
  - `/overview` — **Repository Overview**: Metadata, visibility/archive/disabled badges, codebase file/directory inventory, proportional language distribution chart, and top file extensions.
  - `/health` — **Repository Health**: Overall status, 7 explainable indicator cards, and prioritized actionable recommendations.
  - `/source-metrics` — **Source Code Metrics**: Collection completeness, physical/blank/non-blank LOC metrics, safety limits, per-language table, and searchable Skipped/Failed file tabs.
  - `/comment-metrics` — **Comment Metrics**: Single-line, block, unique total comment lines, density %, and per-language support breakdown (`supported`, `partial_support`, `unsupported`).
  - `/activity` — **Repository Activity**: 90-day commit KPIs, activity classification, latest commit card, daily commit bar chart (`commitsByDay`), contributor links, and pagination completeness.
  - `/anomalies` — **Anomaly Detection**: Detection summary, language thresholds, informational skipped language groups, and filterable/searchable flagged file cards.
  - `/about` — **Documentation**: Methodology, formulas, supported comment languages, and REST endpoint reference.

---

## 3. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 19 + Vite 8 | Single-page application and client-side views |
| Styling | Tailwind CSS 4 | Responsive light-theme developer UI & visualizations |
| Backend | Node.js + Express 5 | REST API server and request orchestration |
| Data Source | GitHub REST API | Public repository metadata, trees, commits, and blobs |
| Statistical Engine | JavaScript (`Math.log1p` / IQR) | Language-specific file-size outlier detection |
| Lexical Engine | JavaScript State Machine | Language-aware comment line analysis |
| Testing | Node.js Built-in Test Runner (`node --test`) | Backend, API HTTP, and frontend utility test suites |

*(CodePulse does not use a database, machine-learning model, or vulnerability scanner in the current version.)*

---

## 4. Architecture & Project Structure

```text
CodePulse/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AnalysisFormBar.jsx
│   │   │   ├── EmptyAnalysisState.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── MetricCard.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── pages/
│   │   │   ├── AboutPage.jsx
│   │   │   ├── ActivityPage.jsx
│   │   │   ├── AnomaliesPage.jsx
│   │   │   ├── CommentMetricsPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── HealthPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   ├── OverviewPage.jsx
│   │   │   └── SourceMetricsPage.jsx
│   │   ├── utils/
│   │   │   ├── api.js
│   │   │   ├── formatters.js
│   │   │   ├── githubUrl.js
│   │   │   └── routes.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── test/
│   │   └── frontendUtils.test.js
│   ├── vite.config.js
│   └── package.json
├── server/
│   ├── controllers/
│   │   ├── analysisController.js
│   │   └── repositoryController.js
│   ├── routes/
│   │   └── repositoryRoutes.js
│   ├── services/
│   │   ├── githubService.js
│   │   └── metricsCollectionService.js
│   ├── utils/
│   │   ├── activityAnalyzer.js
│   │   ├── anomalyAnalyzer.js
│   │   ├── commentAnalyzer.js
│   │   ├── fileAnalyzer.js
│   │   ├── githubValidator.js
│   │   ├── healthAnalyzer.js
│   │   └── sourceMetricsAnalyzer.js
│   ├── test/
│   │   ├── activityAnalyzer.test.js
│   │   ├── analysisIntegration.test.js
│   │   ├── anomalyAnalyzer.test.js
│   │   ├── apiEndpoints.test.js
│   │   ├── commentAnalyzer.test.js
│   │   ├── healthAnalyzer.test.js
│   │   ├── metricsCollection.test.js
│   │   └── sourceMetricsAnalyzer.test.js
│   ├── server.js
│   └── package.json
└── README.md
```

---

## 5. Installation & Environment Configuration

### Prerequisites
- Node.js (v20+ recommended; verified on v26.13.0)
- npm

### Install Dependencies

```bash
npm install --prefix server
npm install --prefix client
```

### Environment Variables (`server/.env`, optional)

Create `server/.env` if needed (never commit `.env` files or tokens):

```env
PORT=5000
GITHUB_TOKEN=your_github_personal_access_token_optional
CLIENT_ORIGIN=http://localhost:5173
```

- `GITHUB_TOKEN`: Optional public-repo GitHub token to raise GitHub REST API rate limits from 60 requests/hour (unauthenticated) to 5,000 requests/hour.
- `CLIENT_ORIGIN`: Allowed CORS origin(s), comma-separated (defaults to `http://localhost:5173`).

Optional frontend variable (`client/.env`):

```env
VITE_API_BASE_URL=
```

Leave empty during local development to use the Vite `/api` proxy configured in `client/vite.config.js`.

---

## 6. Running the Application

Start the backend in one terminal:

```bash
npm run dev --prefix server
```

Start the frontend in a second terminal:

```bash
npm run dev --prefix client
```

- Backend runs at `http://localhost:5000` (`GET /api/health`)
- Frontend runs at `http://localhost:5173`

---

## 7. API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | Backend welcome text |
| `GET` | `/api/health` | Service health status (`{ success: true, message }`) |
| `POST` | `/api/repositories/validate` | Validate URL and check repository availability |
| `POST` | `/api/repositories/analyze` | Execute complete repository analysis pipeline |

### `POST /api/repositories/analyze`
Request body:

```json
{
  "repositoryUrl": "https://github.com/expressjs/express"
}
```

Response (`200 OK`) `data` sections:
- `metadata`: Repository details (`fullName`, `owner`, `stars`, `forks`, `openIssues`, `defaultBranch`, timestamps, `archived`, `disabled`, `language`).
- `tree`: File/directory counts, `hasReadme`, `extensions`, `languages`, `truncated`, `completeness`.
- `health`: `overallStatus`, 7 `indicators`, and `recommendations`.
- `activity`: 90-day `commitCount`, `contributorCount`, `commitsPerDay`, `commitsPerWeek`, `commitsByDay`, `latestCommit`, `activityStatus`, `pagination`, `dataCompleteness`.
- `anomalies`: `status`, `method`, `sampleSize`, `minimumGroupSize`, `analyzedGroups`, `skippedGroups`, `skippedLanguages`, `thresholdsByLanguage`, `anomalies`, `anomalyCount`, `sourceTreeTruncated`, `explanation`.
- `metrics`: `status`, `dataCompleteness`, `isComplete`, `summary` (physical LOC + comment totals & percentages), `fileCounts`, `skippedFiles`, `failedFiles`, `languages`, `limits`, `explanation`.

---

## 8. Methodology Summary

### Health Analysis
Evaluates 7 indicators using transparent rules:
- **Maintenance Activity:** `0–30` days (`good`), `31–90` days (`moderate`), `>90` days (`needs_attention`), invalid/missing/future (`unknown`).
- **Repository Status:** `disabled` (`needs_attention`), `archived` (`info`), active (`good`).
- **Documentation:** Presence of root/sub-tree `README*` (`good` / `needs_attention`).
- **Overall Status Priority:** `needs_attention` → `incomplete` (any `unknown`) → `moderate` → `good`.

### File-Size Anomaly Detection
1. Filter valid source files (`size >= 0`, non-empty path).
2. Group by detected language; skip groups with `< 8` files (`skippedLanguages`) to avoid false positives.
3. Transform sizes using `ln(1 + size)` to handle skewed distributions.
4. Compute `Q1`, `Q3`, `IQR = Q3 - Q1`, and `Upper Fence = Q3 + 1.5 × IQR`.
5. Convert back to bytes via `expm1(Upper Fence)` and flag files above the threshold with severity (`high` at `>= 2×` threshold, otherwise `moderate`) and investigation guidance.

### Source-Code & Comment Metrics
- **Physical LOC:** Counts `totalLines`, `blankLines`, and `nonBlankLines` across retrieved source files with safety bounds (`maxFilesAnalyzed: 50`, `maxFileSizeBytes: 256 KB`).
- **Comment Lines:** Uses language-aware lexical scanners tracking distinct physical line indices for `singleLineCommentLines`, `blockCommentLines`, and their union `totalCommentLines`. Comment percentages use only comment-supported lines as the denominator; unsupported files retain `null` comment fields and mixed languages report `partial_support`.

---

## 9. Testing Instructions

Run the complete test, lint, and build suite from the repository root:

```bash
npm test --prefix server
npm test --prefix client
npm run lint --prefix client
npm run build --prefix client
```

---

## 10. Known Limitations

- Analyzes publicly accessible GitHub repositories only (private repositories without appropriate credentials are not supported).
- GitHub REST API unauthenticated requests are rate-limited to 60 requests/hour; setting `GITHUB_TOKEN` increases limits to 5,000 requests/hour.
- Very large repositories may return a truncated Git recursive tree from GitHub, bounding file inventory and statistical coverage.
- Source-code and comment retrieval is intentionally capped at 50 files (`<= 256 KB` per file) to protect API rate limits and latency.
- Comment metrics conservatively mark multi-grammar or dynamic-syntax languages (`.jsx`, `.tsx`, `Vue`, `Svelte`, `Shell`, `Ruby`, `PHP`, etc.) as `unsupported` rather than producing inaccurate regex counts.
- File-size anomalies indicate statistical outliers, not software defects or security vulnerabilities.
- Commit activity covers a rolling 90-day window capped at 500 commits (5 pages × 100).

---

## 11. Future Enhancements

- Database persistence (e.g., MongoDB or PostgreSQL) to track repository health and metrics snapshots over time.
- GitHub OAuth authentication for private repository analysis and per-user rate-limit quotas.
- Dedicated JSX/TSX and multi-grammar SFC (Vue/Svelte) parsers for comment density coverage.
- Asynchronous background job queue for analyzing large repositories beyond the 50-file synchronous cap.
- Automated end-to-end browser test suite (Playwright/Cypress) and CI/CD pipeline integration.
