const BADGE_STYLES = {
  good: "bg-emerald-50 text-emerald-700 border-emerald-200",
  complete: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  supported: "bg-emerald-50 text-emerald-700 border-emerald-200",
  moderate: "bg-amber-50 text-amber-700 border-amber-200",
  partial: "bg-amber-50 text-amber-700 border-amber-200",
  partial_support: "bg-amber-50 text-amber-700 border-amber-200",
  limit_reached: "bg-amber-50 text-amber-700 border-amber-200",
  insufficient_data: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-orange-50 text-orange-700 border-orange-200",
  needs_attention: "bg-red-50 text-red-700 border-red-200",
  high: "bg-red-50 text-red-700 border-red-200",
  inactive: "bg-red-50 text-red-700 border-red-200",
  unavailable: "bg-red-50 text-red-700 border-red-200",
  unsupported: "bg-slate-100 text-slate-700 border-slate-200",
  info: "bg-blue-50 text-blue-700 border-blue-200",
  no_source_files: "bg-blue-50 text-blue-700 border-blue-200",
  unknown: "bg-slate-100 text-slate-600 border-slate-200",
};

function StatusBadge({ status, label, className = "" }) {
  const key = String(status || "unknown").toLowerCase();
  const styles = BADGE_STYLES[key] || BADGE_STYLES.unknown;
  const text = label || String(status || "unknown").replaceAll("_", " ").toUpperCase();

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide ${styles} ${className}`}
    >
      {text}
    </span>
  );
}

export default StatusBadge;
