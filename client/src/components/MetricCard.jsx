import AnimatedNumber from "./AnimatedNumber";

const ACCENT_ICON_STYLES = {
  blue: "bg-blue-50 text-blue-600 ring-blue-100",
  indigo: "bg-indigo-50 text-indigo-600 ring-indigo-100",
  cyan: "bg-sky-50 text-sky-600 ring-sky-100",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
  rose: "bg-red-50 text-red-600 ring-red-100",
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
};

function MetricCard({
  label,
  value,
  rawNumericValue,
  numericFormatter,
  helper,
  badge,
  icon: Icon,
  accent = "blue",
  className = "",
}) {
  const iconTone = ACCENT_ICON_STYLES[accent] || ACCENT_ICON_STYLES.blue;
  const canAnimate =
    typeof rawNumericValue === "number" && Number.isFinite(rawNumericValue);

  return (
    <article
      className={`cp-card-interactive flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <span
              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${iconTone}`}
            >
              <Icon className="h-4 w-4" />
            </span>
          )}
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </p>
        </div>
        {badge}
      </div>

      <div className="mt-3.5">
        <p className="tabular-nums break-words text-2xl font-bold tracking-tight text-slate-900">
          {canAnimate ? (
            <AnimatedNumber
              value={rawNumericValue}
              formatter={numericFormatter}
            />
          ) : (
            value
          )}
        </p>
        {helper && (
          <p className="mt-1.5 text-xs leading-5 text-slate-500">{helper}</p>
        )}
      </div>
    </article>
  );
}

export default MetricCard;
