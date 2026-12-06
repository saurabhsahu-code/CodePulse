function EmptyAnalysisState({ title, description, onNavigateDashboard }) {
  return (
    <section className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-xl text-blue-600">
        ⌘
      </div>
      <h2 className="mt-4 text-lg font-bold text-slate-900">
        {title || "No Repository Analyzed Yet"}
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
        {description ||
          "Run a live repository analysis from the Dashboard to inspect real GitHub metrics, health indicators, source lines, comment coverage, and file-size anomalies."}
      </p>
      <button
        type="button"
        onClick={onNavigateDashboard}
        className="mt-5 inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        Go to Dashboard to Analyze
      </button>
    </section>
  );
}

export default EmptyAnalysisState;
