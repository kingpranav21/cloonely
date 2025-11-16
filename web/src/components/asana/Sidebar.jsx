const defaultNav = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "tasks", label: "My tasks" },
  { id: "inbox", label: "Inbox" },
  { id: "reporting", label: "Reporting" },
  { id: "goals", label: "Goals" }
];

const favoriteItems = [
  { id: "fav-1", label: "Cross-functional project plan" },
  { id: "fav-2", label: "Product roadmap" },
  { id: "fav-3", label: "Customer feedback triage" }
];

export default function Sidebar({ sections = defaultNav, active, onSelect, ...props }) {
  return (
    <aside
      data-testid="asana-sidebar"
      className="w-[17rem] bg-asana-slate text-white flex flex-col border-r border-slate-800"
      {...props}
    >
      <div className="px-6 py-5 border-b border-slate-800">
        <p className="text-xs uppercase tracking-wide text-slate-400">Workspace</p>
        <p className="mt-1 text-lg font-semibold tracking-tight">Clooney Asana Clone</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-7">
        <div>
          <p className="px-2 text-[11px] uppercase tracking-widest text-slate-400">Quick access</p>
          <ul className="mt-2 space-y-1.5">
            {sections.map((item) => {
              const isActive = item.id === active;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    data-testid={`nav-${item.id}`}
                    onClick={() => onSelect?.(item.id)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-asana-slate/40 focus:ring-white/60 ${
                      isActive
                        ? "bg-asana-indigo text-white shadow-sm"
                        : "text-slate-200 hover:bg-slate-800/80"
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <div className="flex items-center justify-between px-2 text-[11px] uppercase tracking-widest text-slate-400">
            <span>Favorites</span>
            <button type="button" className="text-xs text-slate-400 hover:text-white transition">
              +
            </button>
          </div>
          <ul className="mt-2 space-y-1.5">
            {favoriteItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="w-full text-left px-3 py-2 rounded-md text-sm text-slate-200 hover:bg-slate-800/80 transition"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="px-2 text-[11px] uppercase tracking-widest text-slate-400">More</p>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
            <li>
              <button type="button" className="px-3 py-2 rounded-md hover:bg-slate-800/80 transition">
                Templates
              </button>
            </li>
            <li>
              <button type="button" className="px-3 py-2 rounded-md hover:bg-slate-800/80 transition">
                Portfolios
              </button>
            </li>
            <li>
              <button type="button" className="px-3 py-2 rounded-md hover:bg-slate-800/80 transition">
                Goals
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <div className="px-6 py-4 border-t border-slate-800 text-xs text-slate-400">
        <p className="font-medium text-slate-200">Try the mobile app</p>
        <p className="mt-1">Scan to download the Asana mobile experience.</p>
      </div>
    </aside>
  );
}

