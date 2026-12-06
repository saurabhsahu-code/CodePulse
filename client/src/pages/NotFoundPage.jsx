function NotFoundPage({ pathname, onNavigate }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-10 text-center">
      <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
        404 — Page Not Found
      </p>
      <h2 className="mt-2 text-2xl font-bold text-slate-900">
        Unknown Route
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        The requested path{" "}
        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-800">
          {pathname}
        </span>{" "}
        does not exist in CodePulse.
      </p>
      <button
        type="button"
        onClick={() => onNavigate("/")}
        className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        Return to Dashboard
      </button>
    </section>
  );
}

export default NotFoundPage;
