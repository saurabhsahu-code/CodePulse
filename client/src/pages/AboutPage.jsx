import {
  AnomalyIcon,
  ArrowRightIcon,
  BookIcon,
  CodeMetricsIcon,
  CommentIcon,
  HealthIcon,
  LayersIcon,
} from "../components/Icons";

function AboutPage({ onNavigate }) {
  return (
    <div className="space-y-6">
      {/* About CodePulse */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
            <BookIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              About CodePulse
            </h2>
            <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">
              CodePulse is a full-stack Repository Health Monitoring and
              Explainable Anomaly Detection platform built with React 19, Vite,
              Tailwind CSS 4, Node.js, Express 5, and the GitHub REST API.
              Rather than producing an opaque percentage score, every assessment
              is backed by explicit evidence, deterministic statistical
              thresholds, and clearly stated collection boundaries.
            </p>
          </div>
        </div>
      </section>

      {/* Architecture Overview */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2.5">
          <LayersIcon className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">
            System Architecture
          </h2>
        </div>
        <p className="mt-1.5 text-sm text-slate-500">
          A stateless client-server pipeline with isolated analyzers so partial
          GitHub rate limits or blob timeouts never discard core repository
          insights.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {[
            {
              step: "01 · Client SPA",
              title: "React 19 + Vite + Tailwind CSS 4",
              body: "Validates public GitHub HTTPS URLs client-side, persists the latest session analysis in sessionStorage, and renders 8 views with zero external chart/UI bloat.",
            },
            {
              step: "02 · API Server",
              title: "Express 5 Analysis Pipeline",
              body: "Fetches repository metadata, recursive Git tree, 90-day commits (up to 5 pages / 500 commits), and SHA-deduplicated source blobs under strict timeouts.",
            },
            {
              step: "03 · Explainable Analyzers",
              title: "Deterministic & Statistical Modules",
              body: "Independent analyzers compute 7 health indicators, log-transformed IQR file-size anomalies, physical LOC, and lexical comment counts.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200/80 bg-slate-50/75 p-4"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                {item.step}
              </span>
              <h3 className="mt-1 text-sm font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Methodology Grid */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
              <HealthIcon className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              1. Transparent Health Indicators
            </h3>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-600">
            Evaluates 7 indicators: Maintenance Activity (0–30 days good, 31–90
            days moderate, &gt;90 days needs attention), Repository Status,
            Issue Tracking, Open Work Items (informational), README detection,
            Codebase Composition, and File-Tree Completeness. Generates
            actionable recommendations strictly from observed conditions without
            inventing a weighted percentage grade.
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-amber-100">
              <AnomalyIcon className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              2. Log-Transformed IQR Anomalies
            </h3>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-600">
            Groups recognized source files by programming language (minimum 8
            files per group), applies natural log transformation{" "}
            <span className="font-mono text-slate-800">ln(1 + size)</span>,
            computes{" "}
            <span className="font-mono text-slate-800">
              Upper Fence = Q3 + 1.5 × IQR
            </span>
            , and converts back to bytes. Flags structural file-size outliers
            with explanations without claiming code defects or security
            vulnerabilities.
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
              <CodeMetricsIcon className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              3. Bounded Physical Source Metrics
            </h3>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-600">
            Retrieves file blobs via SHA deduplication with strict operational
            safety caps (50 files max, 256 KB max file size, concurrency 4,
            per-file 6s timeout, global 20s timeout), strict Base64 validation,
            binary detection, and explicit completeness classifications (
            <span className="font-mono">complete</span>,{" "}
            <span className="font-mono">limit_reached</span>,{" "}
            <span className="font-mono">partial</span>,{" "}
            <span className="font-mono">no_source_files</span>,{" "}
            <span className="font-mono">unavailable</span>).
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600 ring-1 ring-sky-100">
              <CommentIcon className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              4. Language-Aware Comment Metrics
            </h3>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-600">
            Uses deterministic lexical state machines for 18 languages
            (JavaScript, TypeScript, Python, Java, C, C++, C/C++ Header, C#,
            Go, Rust, Swift, Kotlin, Dart, Scala, SQL, CSS, SCSS, HTML).
            Conservatively marks mixed or ambiguous formats (
            <span className="font-mono">.jsx</span>,{" "}
            <span className="font-mono">.tsx</span>, Vue, Svelte, Shell, Ruby,
            PHP, etc.) unsupported instead of guessing with regexes.
          </p>
        </article>
      </section>

      {/* REST API Reference */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-slate-900">
          Backend REST Endpoints
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Public endpoints exposed by the CodePulse Express API server.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4">Method</th>
                <th className="py-2.5 pr-4">Endpoint</th>
                <th className="py-2.5">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-3 pr-4">
                  <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono font-semibold text-emerald-700">
                    GET
                  </span>
                </td>
                <td className="py-3 pr-4 font-mono font-semibold text-slate-900">
                  /api/health
                </td>
                <td className="py-3">Backend service health check</td>
              </tr>
              <tr>
                <td className="py-3 pr-4">
                  <span className="rounded bg-blue-50 px-2 py-0.5 font-mono font-semibold text-blue-700">
                    POST
                  </span>
                </td>
                <td className="py-3 pr-4 font-mono font-semibold text-slate-900">
                  /api/repositories/validate
                </td>
                <td className="py-3">
                  Validate HTTPS GitHub URL and repository existence
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4">
                  <span className="rounded bg-blue-50 px-2 py-0.5 font-mono font-semibold text-blue-700">
                    POST
                  </span>
                </td>
                <td className="py-3 pr-4 font-mono font-semibold text-slate-900">
                  /api/repositories/analyze
                </td>
                <td className="py-3">
                  Run full metadata, tree, health, 90-day activity,
                  source/comment metrics, and anomaly pipeline
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            <span>Back to Dashboard</span>
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
