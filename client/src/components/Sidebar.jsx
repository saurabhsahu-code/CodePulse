import { ROUTES } from "../utils/routes";

const ROUTE_ICONS = {
  dashboard: "◫",
  overview: "◈",
  health: "♥",
  "source-metrics": "≡",
  "comment-metrics": "❝",
  activity: "◔",
  anomalies: "⚠",
  about: "ⓘ",
};

const SECTIONS = [
  { id: "workspace", label: "Workspace" },
  { id: "analysis", label: "Analysis Views" },
  { id: "reference", label: "Reference" },
];

function Sidebar({ currentPath, onNavigate, analysis, isMobileOpen, onCloseMobile }) {
  const getRouteBadge = (routeId) => {
    if (!analysis) {
      return null;
    }

    if (routeId === "anomalies" && Number.isFinite(analysis.anomalies?.anomalyCount)) {
      return {
        text: String(analysis.anomalies.anomalyCount),
        style:
          analysis.anomalies.anomalyCount > 0
            ? "bg-amber-100 text-amber-800"
            : "bg-slate-100 text-slate-600",
      };
    }

    if (routeId === "health" && analysis.health?.overallStatus) {
      const status = analysis.health.overallStatus;
      const dotColor =
        status === "good"
          ? "bg-emerald-500"
          : status === "moderate"
            ? "bg-amber-500"
            : status === "needs_attention"
              ? "bg-red-500"
              : "bg-slate-400";
      return { dotColor };
    }

    return null;
  };

  const handleLinkClick = (event, targetPath) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onNavigate(targetPath);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const navContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="mb-8 flex items-center justify-between gap-3">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, "/")}
          className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
            C
          </div>
          <div>
            <span className="block text-xl font-bold text-slate-900">
              CodePulse
            </span>
            <span className="block text-xs text-slate-500">
              Repository Intelligence
            </span>
          </div>
        </a>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            ✕
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="flex-1 space-y-6 overflow-y-auto">
        {SECTIONS.map((section) => {
          const items = ROUTES.filter((route) => route.section === section.id);
          return (
            <div key={section.id}>
              <p className="mb-2.5 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {section.label}
              </p>

              <ul className="space-y-1">
                {items.map((item) => {
                  const isActive = currentPath === item.path;
                  const badge = getRouteBadge(item.id);

                  return (
                    <li key={item.id}>
                      <a
                        href={item.path}
                        onClick={(e) => handleLinkClick(e, item.path)}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-blue-600 ${
                          isActive
                            ? "bg-blue-50 text-blue-700"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span aria-hidden="true" className="w-4 text-center">
                            {ROUTE_ICONS[item.id] || "•"}
                          </span>
                          <span>{item.label}</span>
                        </span>

                        {badge?.text !== undefined && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${badge.style}`}
                          >
                            {badge.text}
                          </span>
                        )}

                        {badge?.dotColor && (
                          <span
                            className={`h-2 w-2 rounded-full ${badge.dotColor}`}
                            aria-hidden="true"
                          />
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-6 border-t border-slate-200 pt-4">
        <p className="text-xs font-medium text-slate-600">
          CodePulse v1.0.0
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Explainable Repository Health
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white px-4 py-6 shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;
