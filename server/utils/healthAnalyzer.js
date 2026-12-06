
const getMaintenanceStatus = (pushedAt) => {
  if (!pushedAt) {
    return {
      value: null,
      status: "unknown",
      explanation: "Last push date is unavailable.",
    };
  }

  const pushDate = new Date(pushedAt);

  if (Number.isNaN(pushDate.getTime())) {
    return {
      value: null,
      status: "unknown",
      explanation: "Last push date is invalid.",
    };
  }

  const daysSinceLastPush = Math.floor(
    (Date.now() - pushDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSinceLastPush < 0) {
    return {
      value: daysSinceLastPush,
      status: "unknown",
      explanation: "Last push date is in the future.",
    };
  }

  let status;
  let explanation;

  if (daysSinceLastPush <= 30) {
    status = "good";
    explanation = "The repository has received a recent code push.";
  } else if (daysSinceLastPush <= 90) {
    status = "moderate";
    explanation = "The repository has not received a code push recently.";
  } else {
    status = "needs_attention";
    explanation = "No code push has been detected in over 90 days.";
  }

  return {
    value: daysSinceLastPush,
    status,
    explanation,
  };
};

const getRepositoryStatus = (metadata) => {
  if (metadata.disabled) {
    return {
      value: "disabled",
      status: "needs_attention",
      explanation: "GitHub has disabled this repository.",
    };
  }

  if (metadata.archived) {
    return {
      value: "archived",
      status: "info",
      explanation: "This repository has been archived by its owner.",
    };
  }

  return {
    value: "active",
    status: "good",
    explanation: "The repository is not archived or disabled.",
  };
};

const getIssueTrackingStatus = (hasIssues) => {
  if (typeof hasIssues !== "boolean") {
    return {
      value: null,
      status: "unknown",
      explanation: "Issue-tracking information is unavailable.",
    };
  }

  return {
    value: hasIssues,
    status: hasIssues ? "good" : "info",
    explanation: hasIssues
      ? "GitHub issue tracking is enabled."
      : "GitHub issue tracking is disabled.",
  };
};

const getOpenWorkItemsStatus = (openIssues) => {
  if (!Number.isFinite(openIssues) || openIssues < 0) {
    return {
      value: null,
      status: "unknown",
      explanation: "Open work-item information is unavailable.",
    };
  }

  return {
    value: openIssues,
    status: "info",
    explanation:
      "This count includes open issues and pull requests. It is informational, not a quality score.",
  };
};

const getDocumentationStatus = (hasReadme) => {
  if (typeof hasReadme !== "boolean") {
    return {
      value: null,
      status: "unknown",
      explanation: "Documentation information is unavailable.",
    };
  }

  return {
    value: hasReadme,
    status: hasReadme ? "good" : "needs_attention",
    explanation: hasReadme
      ? "A README file was found in the repository."
      : "No README file was found in the analyzed file tree.",
  };
};

const getCodebaseStatus = (tree) => {
  if (
    !Number.isFinite(tree.totalFiles) ||
    !Number.isFinite(tree.sourceFiles) ||
    !Number.isFinite(tree.supportingFiles) ||
    tree.totalFiles < 0 ||
    tree.sourceFiles < 0 ||
    tree.supportingFiles < 0
  ) {
    return {
      value: null,
      status: "unknown",
      explanation: "Codebase composition could not be evaluated.",
    };
  }

  return {
    value: {
      totalFiles: tree.totalFiles,
      sourceFiles: tree.sourceFiles,
      supportingFiles: tree.supportingFiles,
      languages: tree.languages,
    },
    status: "info",
    explanation:
      "File counts and language distribution describe repository composition, not code quality.",
  };
};

const getAnalysisCompletenessStatus = (tree) => {
  if (typeof tree.truncated !== "boolean") {
    return {
      value: null,
      status: "unknown",
      explanation: "File-tree completeness information is unavailable.",
    };
  }

  if (tree.truncated) {
    return {
      value: tree.completeness ?? null,
      status: "needs_attention",
      explanation:
        "GitHub returned an incomplete file tree. Some files may be missing from the analysis.",
    };
  }

  if (
    typeof tree.completeness !== "string" ||
    tree.completeness.trim().length === 0
  ) {
    return {
      value: null,
      status: "unknown",
      explanation: "Analysis completeness information is unavailable.",
    };
  }

  return {
    value: tree.completeness,
    status: "good",
    explanation: "The complete file tree was retrieved successfully.",
  };
};

const buildRecommendations = (metadata, tree, indicators, options = {}) => {
  const recommendations = [];

  if (indicators.repositoryStatus?.value === "disabled") {
    recommendations.push({
      id: "repository-disabled",
      category: "Repository Status",
      priority: "high",
      title: "Repository is disabled on GitHub",
      reason: indicators.repositoryStatus.explanation,
      action:
        "Review GitHub repository status or owner settings before depending on this project.",
    });
  }

  if (indicators.repositoryStatus?.value === "archived") {
    recommendations.push({
      id: "repository-archived",
      category: "Repository Status",
      priority: "info",
      title: "Repository is archived (read-only)",
      reason: indicators.repositoryStatus.explanation,
      action:
        "Expect no new upstream updates; check for active forks if continued maintenance is needed.",
    });
  }

  if (indicators.documentation?.status === "needs_attention") {
    recommendations.push({
      id: "add-readme",
      category: "Documentation",
      priority: "high",
      title: "Add a root README file",
      reason: indicators.documentation.explanation,
      action:
        "Create a README.md explaining the repository purpose, setup steps, and usage instructions.",
    });
  }

  if (indicators.maintenance?.status === "needs_attention") {
    recommendations.push({
      id: "stale-maintenance",
      category: "Maintenance",
      priority: "medium",
      title: "Review repository maintenance activity",
      reason: indicators.maintenance.explanation,
      action:
        "Verify whether the project is still actively maintained, has pending dependency updates, or should be archived.",
    });
  } else if (indicators.maintenance?.status === "moderate") {
    recommendations.push({
      id: "moderate-maintenance",
      category: "Maintenance",
      priority: "low",
      title: "Monitor recent update cadence",
      reason: indicators.maintenance.explanation,
      action:
        "Review recent pull requests and open issues if ongoing active maintenance is expected.",
    });
  }

  if (
    indicators.issueTracking?.value === false &&
    !metadata?.archived &&
    !metadata?.disabled
  ) {
    recommendations.push({
      id: "enable-issue-tracking",
      category: "Collaboration",
      priority: "low",
      title: "Issue tracking is disabled",
      reason: indicators.issueTracking.explanation,
      action:
        "Consider enabling GitHub Issues or documenting an external issue tracker in the README.",
    });
  }

  if (indicators.analysisCompleteness?.status === "needs_attention") {
    recommendations.push({
      id: "truncated-file-tree",
      category: "Completeness",
      priority: "medium",
      title: "Account for truncated repository tree",
      reason: indicators.analysisCompleteness.explanation,
      action:
        "Treat file counts, anomaly thresholds, and source metrics as partial coverage of the codebase.",
    });
  }

  const anomalies = options?.anomalies;
  if (anomalies?.status === "completed" && anomalies.anomalyCount > 0) {
    recommendations.push({
      id: "review-file-size-anomalies",
      category: "Code Structure",
      priority: "medium",
      title: `Inspect ${anomalies.anomalyCount} oversized source file(s)`,
      reason: anomalies.explanation,
      action:
        "Check flagged files in Anomaly Detection to verify whether they are intentional bundles/generated files or modularization candidates.",
    });
  }

  const metrics = options?.metrics;
  if (
    metrics &&
    (metrics.status === "partial" || metrics.status === "limit_reached")
  ) {
    recommendations.push({
      id: "bounded-source-metrics",
      category: "Source Metrics",
      priority: "info",
      title: "Source-code metrics represent bounded coverage",
      reason: metrics.explanation,
      action:
        "Review skipped and failed file details under Source Code Metrics for exact collection boundaries.",
    });
  }

  return recommendations;
};

export const analyzeRepositoryHealth = (metadata = {}, tree = {}, options = {}) => {
  const indicators = {
    maintenance: getMaintenanceStatus(metadata.pushedAt),
    repositoryStatus: getRepositoryStatus(metadata),
    issueTracking: getIssueTrackingStatus(metadata.hasIssues),
    openWorkItems: getOpenWorkItemsStatus(metadata.openIssues),
    documentation: getDocumentationStatus(tree.hasReadme),
    codebase: getCodebaseStatus(tree),
    analysisCompleteness: getAnalysisCompletenessStatus(tree),
  };

  const statuses = Object.values(indicators).map(
    (indicator) => indicator.status
  );

  let overallStatus = "good";

  if (statuses.includes("needs_attention")) {
    overallStatus = "needs_attention";
  } else if (statuses.includes("unknown")) {
    overallStatus = "incomplete";
  } else if (statuses.includes("moderate")) {
    overallStatus = "moderate";
  }

  const recommendations = buildRecommendations(
    metadata,
    tree,
    indicators,
    options
  );

  return {
    overallStatus,
    indicators,
    recommendations,
  };
};
