const BADGE_STYLES = {
  good: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  complete: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  active: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  supported: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  moderate: "bg-amber-50 text-amber-700 border-amber-200/80",
  partial: "bg-amber-50 text-amber-700 border-amber-200/80",
  partial_support: "bg-amber-50 text-amber-700 border-amber-200/80",
  limit_reached: "bg-amber-50 text-amber-700 border-amber-200/80",
  insufficient_data: "bg-amber-50 text-amber-700 border-amber-200/80",
  incomplete: "bg-amber-50 text-amber-700 border-amber-200/80",
  low: "bg-orange-50 text-orange-700 border-orange-200/80",
  needs_attention: "bg-red-50 text-red-700 border-red-200/80",
  high: "bg-red-50 text-red-700 border-red-200/80",
  inactive: "bg-red-50 text-red-700 border-red-200/80",
  unavailable: "bg-red-50 text-red-700 border-red-200/80",
  unsupported: "bg-slate-100 text-slate-700 border-slate-200",
  info: "bg-blue-50 text-blue-700 border-blue-200/80",
  no_source_files: "bg-blue-50 text-blue-700 border-blue-200/80",
  unknown: "bg-slate-100 text-slate-600 border-slate-200",
};

const DOT_STYLES = {
  good: "bg-emerald-500",
  complete: "bg-emerald-500",
  completed: "bg-emerald-500",
  active: "bg-emerald-500",
  supported: "bg-emerald-500",
  moderate: "bg-amber-500",
  partial: "bg-amber-500",
  partial_support: "bg-amber-500",
  limit_reached: "bg-amber-500",
  insufficient_data: "bg-amber-500",
  incomplete: "bg-amber-500",
  low: "bg-orange-500",
  needs_attention: "bg-red-500",
  high: "bg-red-500",
  inactive: "bg-red-500",
  unavailable: "bg-red-500",
  unsupported: "bg-slate-400",
  info: "bg-blue-500",
  no_source_files: "bg-blue-500",
  unknown: "bg-slate-400",
};

function StatusBadge({ status, label, showDot = true, className = "" }) {
  const key = String(status || "unknown").toLowerCase();
  const styles = BADGE_STYLES[key] || BADGE_STYLES.unknown;
  const dotColor = DOT_STYLES[key] || DOT_STYLES.unknown;
  const text =
    label || String(status || "unknown").replaceAll("_", " ").toUpperCase();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${styles} ${className}`}
    >
      {showDot && (
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`}
          aria-hidden="true"
        />
      )}
      <span>{text}</span>
    </span>
  );
}

export default StatusBadge;
