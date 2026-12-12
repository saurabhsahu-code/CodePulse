import EmptyAnalysisState from "../components/EmptyAnalysisState";
import {
  CodeMetricsIcon,
  ExternalLinkIcon,
  GitBranchIcon,
  LayersIcon,
  OverviewIcon,
  StarIcon,
} from "../components/Icons";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import { formatDateTime, formatNumber } from "../utils/formatters";

const LANGUAGE_COLORS = [
  "bg-blue-600",
  "bg-indigo-600",
  "bg-sky-500",
  "bg-emerald-600",
  "bg-amber-500",
  "bg-rose-500",
  "bg-violet-600",
  "bg-teal-500",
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

  const maxExtCount = topExtensions[0]?.count || 1;

  return (
    <div className="space-y-6">
      {/* Metadata Header */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <OverviewIcon className="h-3.5 w-3.5 text-blue-600" />
                <span>Repository Metadata</span>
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

            <h2 className="mt-2.5 break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {metadata.fullName}
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              {metadata.description || "No repository description available."}
            </p>
          </div>

          <a
            href={metadata.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow-2xs transition hover:border-blue-200 hover:bg-blue-50"
          >
            <span>View on GitHub</span>
            <ExternalLinkIcon className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-medium text-slate-500">Owner</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {metadata.owner || "Unavailable"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-medium text-slate-500">Default Branch</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
              {metadata.defaultBranch || "Unavailable"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-medium text-slate-500">Created At</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {formatDateTime(metadata.createdAt)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-medium text-slate-500">Last Pushed</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {formatDateTime(metadata.pushedAt)}
            </p>
          </div>
        </div>
      </section>

      {/* Key Counts */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Stars"
          icon={StarIcon}
          accent="amber"
          value={formatNumber(metadata.stars)}
          rawNumericValue={metadata.stars}
          numericFormatter={formatNumber}
          helper="GitHub stargazers"
        />
        <MetricCard
          label="Forks"
          icon={GitBranchIcon}
          accent="blue"
          value={formatNumber(metadata.forks)}
          rawNumericValue={metadata.forks}
          numericFormatter={formatNumber}
          helper="Repository forks"
        />
        <MetricCard
          label="Open Work Items"
          icon={LayersIcon}
          accent="indigo"
          value={formatNumber(metadata.openIssues)}
          rawNumericValue={metadata.openIssues}
          numericFormatter={formatNumber}
          helper="GitHub combined open issues & PRs"
        />
        <MetricCard
          label="Primary Language"
          icon={CodeMetricsIcon}
          accent="cyan"
          value={metadata.language || "Not specified"}
          helper="Reported by GitHub repository metadata"
        />
      </section>

      {/* File Tree Summary */}
      {tree && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                File &amp; Directory Structure
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Recursive Git tree inventory excluding dependency and build
                folders such as <span className="font-mono text-xs">node_modules</span>,{" "}
                <span className="font-mono text-xs">.git</span>,{" "}
                <span className="font-mono text-xs">dist</span>,{" "}
                <span className="font-mono text-xs">build</span>, and{" "}
                <span className="font-mono text-xs">vendor</span>.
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

          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "Total Files", value: formatNumber(tree.totalFiles), tone: "text-slate-900" },
              {
                label: "Directories",
                value: formatNumber(tree.totalDirectories),
                tone: "text-slate-900",
              },
              {
                label: "Source Files",
                value: formatNumber(tree.sourceFiles),
                tone: "text-blue-700",
              },
              {
                label: "Supporting Files",
                value: formatNumber(tree.supportingFiles),
                tone: "text-slate-900",
              },
              {
                label: "Excluded Files",
                value: formatNumber(tree.excludedFiles),
                tone: "text-slate-600",
              },
              {
                label: "README Detected",
                value:
                  typeof tree.hasReadme === "boolean"
                    ? tree.hasReadme
                      ? "Yes"
                      : "No"
                    : "Unavailable",
                tone:
                  tree.hasReadme === true
                    ? "text-emerald-700"
                    : tree.hasReadme === false
                      ? "text-red-700"
                      : "text-slate-900",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5"
              >
                <p className="text-xs font-medium text-slate-500">
                  {item.label}
                </p>
                <p className={`tabular-nums mt-1.5 text-lg font-bold ${item.tone}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Language Distribution */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Language Distribution
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Extension-based classification across recognized source files
              (excluding generated and vendor folders).
            </p>
          </div>
          {totalLanguageFiles > 0 && (
            <span className="tabular-nums rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
              {totalLanguageFiles.toLocaleString()} classified files
            </span>
          )}
        </div>

        {languageDistribution.length > 0 ? (
          <div className="mt-5 space-y-6">
            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/70">
              {languageDistribution.map((item, index) => {
                const percentage = (item.count / totalLanguageFiles) * 100;
                return (
                  <div
                    key={item.language}
                    className={`${LANGUAGE_COLORS[index % LANGUAGE_COLORS.length]} h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full`}
                    style={{ width: `${percentage}%` }}
                    title={`${item.language}: ${item.count} files (${percentage.toFixed(1)}%)`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
              {languageDistribution.map((item, index) => {
                const percentage = (item.count / totalLanguageFiles) * 100;
                return (
                  <div key={item.language}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-semibold text-slate-800">
                        <span
                          className={`h-2.5 w-2.5 rounded-xs ${LANGUAGE_COLORS[index % LANGUAGE_COLORS.length]}`}
                        />
                        {item.language}
                      </span>
                      <span className="tabular-nums text-xs text-slate-600">
                        <strong className="text-sm text-slate-900">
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
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-slate-200/70 bg-slate-50 p-4 text-sm text-slate-500">
            No recognized source-code languages were found in the analyzed tree.
          </p>
        )}
      </section>

      {/* Top File Extensions */}
      {topExtensions.length > 0 && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Top File Extensions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Most common file extensions across the retrieved repository tree.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {topExtensions.map((item) => {
              const widthPct = Math.max(
                8,
                Math.round((item.count / maxExtCount) * 100)
              );
              return (
                <div
                  key={item.ext}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {item.ext === "no-extension" ? "(no ext)" : `.${item.ext}`}
                    </span>
                    <span className="tabular-nums rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700">
                      {item.count.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className="h-full rounded-full bg-blue-500/80"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default OverviewPage;
