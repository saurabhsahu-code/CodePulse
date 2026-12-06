import EmptyAnalysisState from "../components/EmptyAnalysisState";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import { formatNumber, formatPercent } from "../utils/formatters";

function CommentMetricsPage({ analysis, onNavigate }) {
  if (!analysis) {
    return (
      <EmptyAnalysisState
        title="Comment Metrics Unavailable"
        description="Analyze a public GitHub repository first to inspect single-line comments, block comments, comment density, and per-language support status."
        onNavigateDashboard={() => onNavigate("/")}
      />
    );
  }

  const metrics = analysis.metrics;
  const summary = metrics?.summary;
  const languages = Object.entries(metrics?.languages ?? {})
    .map(([language, data]) => ({ language, ...data }))
    .sort((a, b) => (b.totalLines || 0) - (a.totalLines || 0));

  const supportedCount = summary?.commentSupportedFiles ?? 0;
  const unsupportedCount = summary?.commentUnsupportedFiles ?? 0;

  return (
    <div className="space-y-6">
      {/* Methodology & Coverage Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Comment Analysis Coverage
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              CodePulse counts distinct physical comment lines using
              language-aware lexical scanners. Total comment lines equals the
              set union of single-line and block-comment lines, and unsupported
              files (such as .jsx, .tsx, Vue, Shell, or Ruby) are excluded from
              comment percentage denominators rather than guessed with regexes.
            </p>
          </div>
          <StatusBadge
            status={
              supportedCount > 0
                ? unsupportedCount > 0
                  ? "partial_support"
                  : "supported"
                : "unsupported"
            }
            label={
              supportedCount > 0
                ? unsupportedCount > 0
                  ? "PARTIAL SUPPORT"
                  : "FULLY SUPPORTED"
                : "UNSUPPORTED"
            }
          />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Supported Files</p>
            <p className="mt-1 text-lg font-bold text-emerald-700">
              {formatNumber(supportedCount)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Unsupported Files</p>
            <p className="mt-1 text-lg font-bold text-slate-700">
              {formatNumber(unsupportedCount)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Physical LOC Collection</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {(metrics?.status || "unknown").replaceAll("_", " ").toUpperCase()}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Analyzed Source Files</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {formatNumber(metrics?.fileCounts?.analyzed)}
            </p>
          </div>
        </div>
      </section>

      {/* Summary Comment KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Single-Line Comment Lines"
          value={
            summary?.singleLineCommentLines === null
              ? "N/A (Unsupported)"
              : formatNumber(summary?.singleLineCommentLines)
          }
          helper="Distinct physical lines containing //, #, --, etc."
        />
        <MetricCard
          label="Block Comment Lines"
          value={
            summary?.blockCommentLines === null
              ? "N/A (Unsupported)"
              : formatNumber(summary?.blockCommentLines)
          }
          helper="Distinct lines inside multiline/block delimiters"
        />
        <MetricCard
          label="Total Unique Comment Lines"
          value={
            summary?.totalCommentLines === null
              ? "N/A (Unsupported)"
              : formatNumber(summary?.totalCommentLines)
          }
          helper="Union of single-line and block-comment line sets"
        />
        <MetricCard
          label="Comment Line Percentage"
          value={
            summary?.commentLinePercentage === null
              ? "N/A (Unsupported)"
              : formatPercent(summary?.commentLinePercentage)
          }
          helper="Calculated over comment-supported files only"
        />
      </section>

      {/* Per-Language Comment Support Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Per-Language Comment Breakdown
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Languages mixing supported and unsupported extensions (for example,
          .js alongside .jsx) retain metrics from supported files under{" "}
          <span className="font-mono text-xs">partial_support</span>.
        </p>

        {languages.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Language</th>
                  <th className="py-2.5 pr-4">Support Status</th>
                  <th className="py-2.5 pr-4 text-right">Files</th>
                  <th className="py-2.5 pr-4 text-right">Single-Line</th>
                  <th className="py-2.5 pr-4 text-right">Block</th>
                  <th className="py-2.5 pr-4 text-right">Total Comments</th>
                  <th className="py-2.5 text-right">Comment %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {languages.map((row) => (
                  <tr key={row.language}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      <div>{row.language}</div>
                      {row.unsupportedReason && (
                        <p className="mt-1 max-w-md text-xs font-normal leading-4 text-slate-500">
                          {row.unsupportedReason}
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={row.commentSupport} />
                    </td>
                    <td className="py-3 pr-4 text-right text-slate-700">
                      {formatNumber(row.filesAnalyzed)}
                    </td>
                    <td className="py-3 pr-4 text-right text-slate-700">
                      {row.singleLineCommentLines === null
                        ? "—"
                        : formatNumber(row.singleLineCommentLines)}
                    </td>
                    <td className="py-3 pr-4 text-right text-slate-700">
                      {row.blockCommentLines === null
                        ? "—"
                        : formatNumber(row.blockCommentLines)}
                    </td>
                    <td className="py-3 pr-4 text-right font-semibold text-slate-900">
                      {row.totalCommentLines === null
                        ? "—"
                        : formatNumber(row.totalCommentLines)}
                    </td>
                    <td className="py-3 text-right font-semibold text-slate-900">
                      {row.commentLinePercentage === null
                        ? "—"
                        : formatPercent(row.commentLinePercentage)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
            No analyzed source files are available for comment breakdown.
          </p>
        )}
      </section>
    </div>
  );
}

export default CommentMetricsPage;
