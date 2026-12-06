function AboutPage({ onNavigate }) {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          About CodePulse
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          CodePulse is a full-stack Repository Health Monitoring and Explainable
          Anomaly Detection platform built with React 19, Vite, Tailwind CSS 4,
          Node.js, Express 5, and the GitHub REST API. Rather than producing an
          opaque percentage score, every assessment is backed by explicit
          evidence, statistical thresholds, and clear limitations.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900">
            1. Transparent Health Indicators
          </h3>
          <p className="mt-2 text-xs leading-5 text-slate-600">
            Evaluates 7 indicators: Maintenance Activity (0–30 days good, 31–90
            days moderate, &gt;90 days needs attention), Repository Status,
            Issue Tracking, Open Work Items (informational), README detection,
            Codebase Composition, and File-Tree Completeness. Generates
            actionable recommendations strictly from observed conditions.
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900">
            2. Log-Transformed IQR Anomalies
          </h3>
          <p className="mt-2 text-xs leading-5 text-slate-600">
            Groups recognized source files by programming language (minimum 8
            files per group), applies natural log transformation ln(1 + size),
            computes Upper Fence = Q3 + 1.5 × IQR, and converts back to bytes.
            Flags structural file-size outliers with explanations without
            claiming code defects or security vulnerabilities.
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900">
            3. Bounded Physical Source Metrics
          </h3>
          <p className="mt-2 text-xs leading-5 text-slate-600">
            Retrieves file blobs via SHA deduplication with strict operational
            safety caps (50 files max, 256 KB max file size, concurrency 4,
            per-file 6s timeout, global 20s timeout), strict Base64 validation,
            binary detection, and explicit completeness classifications.
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900">
            4. Language-Aware Comment Metrics
          </h3>
          <p className="mt-2 text-xs leading-5 text-slate-600">
            Uses deterministic lexical state machines for 18 languages
            (JavaScript, TypeScript, Python, Java, C, C++, C/C++ Header, C#,
            Go, Rust, Swift, Kotlin, Dart, Scala, SQL, CSS, SCSS, HTML).
            Conservatively marks mixed/ambiguous formats (.jsx, .tsx, Vue,
            Svelte, Shell, Ruby, PHP, etc.) unsupported instead of guessing.
          </p>
        </article>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">
          Backend REST Endpoints
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 uppercase text-slate-500">
                <th className="py-2 pr-4">Method</th>
                <th className="py-2 pr-4">Endpoint</th>
                <th className="py-2">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 pr-4 font-mono font-semibold">GET</td>
                <td className="py-2.5 pr-4 font-mono">/api/health</td>
                <td className="py-2.5">Backend service health check</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono font-semibold">POST</td>
                <td className="py-2.5 pr-4 font-mono">/api/repositories/validate</td>
                <td className="py-2.5">Validate HTTPS GitHub URL and repository existence</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono font-semibold">POST</td>
                <td className="py-2.5 pr-4 font-mono">/api/repositories/analyze</td>
                <td className="py-2.5">
                  Run full metadata, tree, health, 90-day activity, source/comment metrics, and anomaly pipeline
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
