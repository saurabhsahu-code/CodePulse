import { useEffect } from "react";
import { ROUTES } from "../utils/routes";
import {
  CloseIcon,
  PulseLogoIcon,
  ROUTE_ICON_MAP,
} from "./Icons";

const SECTIONS = [
  { id: "workspace", label: "WORKSPACE" },
  { id: "analysis", label: "ANALYSIS VIEWS" },
  { id: "reference", label: "REFERENCE" },
];

function Sidebar({
  currentPath,
  onNavigate,
  analysis,
  isMobileOpen,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!isMobileOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && onCloseMobile) {
        onCloseMobile();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const getRouteBadge = (routeId) => {
    if (!analysis) {
      return null;
    }

    if (
      routeId === "anomalies" &&
      Number.isFinite(analysis.anomalies?.anomalyCount)
    ) {
      return {
        text: String(analysis.anomalies.anomalyCount),
        style:
          analysis.anomalies.anomalyCount > 0
            ? "bg-amber-100 text-amber-800 border border-amber-200"
            : "bg-slate-100 text-slate-600 border border-slate-200",
      };
    }

    if (routeId === "health" && analysis.health?.overallStatus) {
      const status = analysis.health.overallStatus;
      const dotColor =
        status === "good"
          ? "bg-emerald-500"
          : status === "moderate" || status === "incomplete"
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
      {/* Brand Header */}
      <div className="mb-7 flex items-center justify-between gap-3 px-1">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, "/")}
          className="group flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm transition-transform duration-150 group-hover:scale-105">
            <PulseLogoIcon className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-lg font-bold tracking-tight text-slate-900">
              CodePulse
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Repository Intelligence
            </span>
          </div>
        </a>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Main navigation"
        className="flex-1 space-y-6 overflow-y-auto pr-0.5"
      >
        {SECTIONS.map((section) => {
          const items = ROUTES.filter((route) => route.section === section.id);
          return (
            <div key={section.id}>
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {section.label}
              </p>

              <ul className="space-y-1">
                {items.map((item) => {
                  const isActive = currentPath === item.path;
                  const badge = getRouteBadge(item.id);
                  const Icon = ROUTE_ICON_MAP[item.id];

                  return (
                    <li key={item.id}>
                      <a
                        href={item.path}
                        onClick={(e) => handleLinkClick(e, item.path)}
                        aria-current={isActive ? "page" : undefined}
                        className={`group relative flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-blue-600 ${
                          isActive
                            ? "bg-blue-50/90 font-semibold text-blue-700 shadow-2xs ring-1 ring-blue-100"
                            : "text-slate-600 hover:bg-slate-100/75 hover:text-slate-900"
                        }`}
                      >
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-blue-600"
                          />
                        )}

                        <span className="flex min-w-0 items-center gap-3">
                          {Icon && (
                            <Icon
                              className={`h-4 w-4 transition-colors ${
                                isActive
                                  ? "text-blue-600"
                                  : "text-slate-400 group-hover:text-slate-600"
                              }`}
                            />
                          )}
                          <span className="truncate">{item.label}</span>
                        </span>

                        {badge?.text !== undefined && (
                          <span
                            className={`tabular-nums rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.style}`}
                          >
                            {badge.text}
                          </span>
                        )}

                        {badge?.dotColor && (
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${badge.dotColor}`}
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

      {/* Active Workspace Context & Version Footer */}
      <div className="mt-6 space-y-3 border-t border-slate-200/80 pt-4">
        {analysis?.metadata?.fullName && (
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Active Repository
            </p>
            <p className="mt-0.5 truncate text-xs font-semibold text-slate-800">
              {analysis.metadata.fullName}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between px-1">
          <div>
            <p className="text-xs font-semibold text-slate-700">
              CodePulse
            </p>
            <p className="text-[11px] text-slate-400">
              Explainable Repo Health
            </p>
          </div>
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            v1.1
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/90 bg-white px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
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
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] transition-opacity"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white px-4 py-6 shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;
