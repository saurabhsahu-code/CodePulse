function MetricCard({ label, value, helper, badge, className = "" }) {
  return (
    <article
      className={`rounded-xl border border-slate-200 bg-white p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {badge}
      </div>
      <p className="mt-3 break-words text-2xl font-bold text-slate-900">
        {value}
      </p>
      {helper && (
        <p className="mt-2 text-xs leading-5 text-slate-500">{helper}</p>
      )}
    </article>
  );
}

export default MetricCard;
