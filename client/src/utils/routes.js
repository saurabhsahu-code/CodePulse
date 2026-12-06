export const ROUTES = [
  {
    id: "dashboard",
    path: "/",
    aliases: ["/dashboard", "/analyze"],
    label: "Dashboard",
    section: "workspace",
    title: "Dashboard Overview",
    subtitle: "Analyze a public GitHub repository and review summary intelligence.",
  },
  {
    id: "overview",
    path: "/overview",
    aliases: [],
    label: "Repository Overview",
    section: "analysis",
    title: "Repository Overview",
    subtitle: "Repository metadata, file-tree composition, and language distribution.",
  },
  {
    id: "health",
    path: "/health",
    aliases: ["/recommendations"],
    label: "Repository Health",
    section: "analysis",
    title: "Repository Health",
    subtitle: "Transparent health indicators and evidence-based recommendations.",
  },
  {
    id: "source-metrics",
    path: "/source-metrics",
    aliases: [],
    label: "Source Code Metrics",
    section: "analysis",
    title: "Source Code Metrics",
    subtitle: "Physical lines of code, collection completeness, limits, and skipped files.",
  },
  {
    id: "comment-metrics",
    path: "/comment-metrics",
    aliases: [],
    label: "Comment Metrics",
    section: "analysis",
    title: "Comment Metrics",
    subtitle: "Language-aware single-line, block comment, and comment density analysis.",
  },
  {
    id: "activity",
    path: "/activity",
    aliases: [],
    label: "Repository Activity",
    section: "analysis",
    title: "Repository Activity",
    subtitle: "Rolling 90-day commit frequency, contributor participation, and completeness.",
  },
  {
    id: "anomalies",
    path: "/anomalies",
    aliases: [],
    label: "Anomaly Detection",
    section: "analysis",
    title: "File-Size Anomalies",
    subtitle: "Language-specific log-transformed IQR outlier detection and review guidance.",
  },
  {
    id: "about",
    path: "/about",
    aliases: ["/docs", "/documentation"],
    label: "Documentation",
    section: "reference",
    title: "Documentation & Methodology",
    subtitle: "Architecture, statistical methods, lexical comment rules, and API overview.",
  },
];

export const normalizePathname = (pathname) => {
  if (typeof pathname !== "string" || !pathname.trim()) {
    return "/";
  }

  const withoutQuery = pathname.split("?")[0].split("#")[0];
  const trimmed = withoutQuery.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed.toLowerCase();
};

export const matchRoute = (pathname) => {
  const normalized = normalizePathname(pathname);

  for (const route of ROUTES) {
    if (
      route.path === normalized ||
      (Array.isArray(route.aliases) && route.aliases.includes(normalized))
    ) {
      return {
        route,
        isNotFound: false,
      };
    }
  }

  return {
    route: null,
    isNotFound: true,
  };
};
