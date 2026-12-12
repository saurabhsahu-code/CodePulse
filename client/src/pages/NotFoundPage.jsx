import { ArrowRightIcon, BookIcon, PulseLogoIcon } from "../components/Icons";

function NotFoundPage({ pathname, onNavigate }) {
  return (
    <section className="cp-page-enter rounded-2xl border border-slate-200/90 bg-white px-6 py-14 text-center shadow-xs sm:px-10">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
        <PulseLogoIcon className="h-6 w-6" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-widest text-blue-600">
        404 — Page Not Found
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        We could not find that view
      </h2>
      <p className="mx-auto mt-2.5 max-w-md text-sm leading-6 text-slate-600">
        The requested path{" "}
        <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-800">
          {pathname}
        </span>{" "}
        does not match any CodePulse workspace or analysis route.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate("/")}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <span>Return to Dashboard</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate("/about")}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
        >
          <BookIcon className="h-4 w-4 text-slate-500" />
          <span>Documentation</span>
        </button>
      </div>
    </section>
  );
}

export default NotFoundPage;
