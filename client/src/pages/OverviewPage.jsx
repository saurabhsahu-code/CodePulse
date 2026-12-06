import EmptyAnalysisState from "../components/EmptyAnalysisState";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import { formatDateTime, formatNumber } from "../utils/formatters";

const LANGUAGE_COLORS = [
  "bg-blue-500",
  "bg-violet-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-indigo-500",
  "bg-orange-500",
];

function OverviewPage({ analysis, onNavigate }) {
  if (!analysis) {
    return (
      <EmptyAnalysisState
        title="Repository Overview Unavailable"
        description="Analyze a public GitHub repository first to view repository metadata, file-tree composition, extensions, and language distribution."
        onNavigateDashboard={() => onNavigate("/")}
      />
    );
  }

  const { metadata, tree } = analysis;

  const languageDistribution = Object.entries(tree?.languages ?? {})
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count);

  const totalLanguageFiles = languageDistribution.reduce(
    (sum, item) => sum + item.count,
    0
  );

  const topExtensions = Object.entries(tree?.extensions ?? {})
    .map(([ext, count]) => ({ ext, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  return (
    <div className="space-y-6">
      {/* Metadata Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Repository Metadata
              </span>
              <StatusBadge
                status={metadata.isPublic ? "good" : "info"}
                label={metadata.isPublic ? "PUBLIC" : "PRIVATE"}
              />
              <StatusBadge
                status={
                  metadata.disabled
                    ? "needs_attention"
                    : metadata.archived
                      ? "info"
                      : "good"
                }
                label={
                  metadata.disabled
                    ? "DISABLED"
                    : metadata.archived
                      ? "ARCHIVED"
                      : "ACTIVE"
                }
              />
            </div>

            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              {metadata.fullName}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {metadata.description || "No repository description available."}
            </p>
          </div>

          <a
            href={metadata.url}
            target="_blank"
            rel="noreferrer"
            className="w-fit rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            View on GitHub →
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Owner</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {metadata.owner || "Unavailable"}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Default Branch</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {metadata.defaultBranch || "Unavailable"}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Created At</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {formatDateTime(metadata.createdAt)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Last Pushed</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {formatDateTime(metadata.pushedAt)}
            </p>
          </div>
        </div>
      </section>

      {/* Key Counts */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Stars" value={formatNumber(metadata.stars)} />
        <MetricCard label="Forks" value={formatNumber(metadata.forks)} />
        <MetricCard
          label="Open Issues / PRs"
          value={formatNumber(metadata.openIssues)}
          helper="GitHub combined open work items count"
        />
        <MetricCard
          label="Primary Language"
          value={metadata.language || "Not specified"}
          helper="Reported by GitHub repository metadata"
        />
      </section>

      {/* File Tree Summary */}
      {tree && (
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                File & Directory Structure
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Recursive Git tree inventory excluding dependency/build folders
                such as node_modules, .git, dist, build, and vendor.
              </p>
            </div>
            <StatusBadge
              status={tree.truncated ? "partial" : "complete"}
              label={
                tree.truncated
                  ? "INCOMPLETE (TRUNCATED)"
                  : "COMPLETE FILE TREE"
              }
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "Total Files", value: formatNumber(tree.totalFiles) },
              {
                label: "Directories",
                value: formatNumber(tree.totalDirectories),
              },
              {
                label: "Source Files",
                value: formatNumber(tree.sourceFiles),
              },
              {
                label: "Supporting Files",
                value: formatNumber(tree.supportingFiles),
              },
              {
                label: "Excluded Files",
                value: formatNumber(tree.excludedFiles),
              },
              {
                label: "README Detected",
                value:
                  typeof tree.hasReadme === "boolean"
                    ? tree.hasReadme
                      ? "Yes"
                      : "No"
                    : "Unavailable",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-slate-100 bg-slate-50 p-3.5"
              >
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="mt-1.5 text-lg font-bold text-slate-900">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Language Distribution */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Language Distribution
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Extension-based classification across recognized source files
          (excluding generated/vendor folders).
        </p>

        {languageDistribution.length > 0 ? (
          <div className="mt-5 space-y-5">
            <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
              {languageDistribution.map((item, index) => {
                const percentage = (item.count / totalLanguageFiles) * 100;
                return (
                  <div
                    key={item.language}
                    className={`${LANGUAGE_COLORS[index % LANGUAGE_COLORS.length]} h-full`}
                    style={{ width: `${percentage}%` }}
                    title={`${item.language}: ${item.count} files (${percentage.toFixed(1)}%)`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {languageDistribution.map((item, index) => {
                const percentage = (item.count / totalLanguageFiles) * 100;
                return (
                  <div key={item.language}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-700">
                        <span
                          className={`h-3 w-3 rounded-sm ${LANGUAGE_COLORS[index % LANGUAGE_COLORS.length]}`}
                        />
                        {item.language}
                      </span>
                      <span className="text-slate-600">
                        <strong className="text-slate-900">
                          {item.count.toLocaleString()}
                        </strong>{" "}
                        ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${LANGUAGE_COLORS[index % LANGUAGE_COLORS.length]}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="border-t border-slate-100 pt-3 text-xs text-slate-500">
              Total language-classified source files:{" "}
              {totalLanguageFiles.toLocaleString()}
            </p>
          </div>
        ) : (
          <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
            No recognized source-code languages were found in the analyzed tree.
          </p>
        )}
      </section>

      {/* Top File Extensions */}
      {topExtensions.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Top File Extensions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Most common file extensions across the full retrieved file tree.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {topExtensions.map((item) => (
              <span
                key={item.ext}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
              >
                <span className="font-mono font-semibold text-slate-900">
                  {item.ext === "no-extension" ? "(no ext)" : `.${item.ext}`}
                </span>
                <span className="rounded bg-white px-1.5 py-0.5 font-semibold text-slate-600">
                  {item.count.toLocaleString()}
                </span>
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default OverviewPage;
