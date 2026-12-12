import { ArrowRightIcon, PulseLogoIcon } from "./Icons";

function EmptyAnalysisState({ title, description, onNavigateDashboard }) {
  return (
    <section className="cp-page-enter rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-xs sm:px-10">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
        <PulseLogoIcon className="h-6 w-6" />
      </div>
      <h2 className="mt-5 text-lg font-bold tracking-tight text-slate-900">
        {title || "No Repository Analyzed Yet"}
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
        {description ||
          "Run a live repository analysis from the Dashboard to inspect real GitHub metrics, health indicators, source lines, comment coverage, and file-size anomalies."}
      </p>
      <button
        type="button"
        onClick={onNavigateDashboard}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        <span>Go to Dashboard to Analyze</span>
        <ArrowRightIcon className="h-4 w-4" />
      </button>
    </section>
  );
}

export default EmptyAnalysisState;
