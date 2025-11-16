const statusStyles = {
  "On track": "bg-emerald-100 text-emerald-700",
  "At risk": "bg-amber-100 text-amber-700",
  "Behind": "bg-rose-100 text-rose-700"
};

export default function ProjectCard({ name, description, status = "On track", owner = "", updated = "" }) {
  return (
    <article className="group relative flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 group-hover:text-asana-indigo transition">
            {name}
          </h3>
          <p className="text-xs text-slate-500">Updated {updated}</p>
        </div>
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
            statusStyles[status] || "bg-slate-100 text-slate-500"
          }`}
        >
          {status}
        </span>
      </header>
      <p className="text-sm text-slate-600 flex-1">{description}</p>
      <footer className="flex items-center justify-between">
        <div className="flex items-center -space-x-2">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-8 w-8 rounded-full border-2 border-white bg-gradient-to-br from-asana-indigo via-indigo-500 to-purple-500"
            />
          ))}
          <span className="ml-3 text-xs font-medium text-slate-500">Owner: {owner}</span>
        </div>
        <button
          type="button"
          className="text-xs font-medium text-asana-indigo hover:underline"
        >
          View details
        </button>
      </footer>
    </article>
  );
}

