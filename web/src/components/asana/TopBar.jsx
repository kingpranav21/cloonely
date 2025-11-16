export default function TopBar({ title, onPrimaryAction, variant = "light" }) {
  const isDark = variant === "dark";

  return (
    <header
      data-testid="asana-topbar"
      className={`h-16 flex items-center justify-between px-6 border-b ${
        isDark ? "bg-[#1f1f24] border-[#2b2b33] text-slate-200" : "bg-white border-slate-200 text-slate-900"
      }`}
    >
      <div className="flex items-center gap-4">
        <h1 className={`text-xl font-semibold tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>{title}</h1>
        <span className={`text-sm hidden md:inline ${isDark ? "text-slate-500" : "text-slate-500"}`}>
          Keep work organised and accessible from anywhere in the workspace.
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <input
            type="search"
            placeholder="Search"
            className={`w-64 rounded-full px-4 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-asana-indigo/40 ${
              isDark
                ? "bg-[#2a2a33] border border-[#34343f] text-slate-200"
                : "border border-slate-200 bg-white text-slate-700"
            }`}
          />
          <span className={`absolute inset-y-0 right-3 flex items-center text-xs ${isDark ? "text-slate-500" : "text-slate-400"}`}>⌘K</span>
        </div>
        <button
          type="button"
          className={`hidden md:inline-flex h-9 w-9 items-center justify-center rounded-full ${
            isDark ? "bg-[#2a2a33] text-slate-300 hover:text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
          aria-label="Help"
        >
          ?
        </button>
        <button
          type="button"
          className={`hidden md:inline-flex h-9 px-3 items-center justify-center gap-2 rounded-full text-sm transition ${
            isDark
              ? "border border-[#353542] bg-[#2a2a33] text-slate-200 hover:bg-[#35353f]"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          <span className="text-xs font-semibold uppercase text-slate-500">New</span>
          <span className={`${isDark ? "text-slate-100" : "text-slate-900"}`}>Project</span>
        </button>
        <button
          type="button"
          data-testid="primary-cta"
          className="inline-flex items-center gap-2 rounded-full bg-asana-indigo px-4 py-2 text-sm font-medium text-white shadow hover:bg-indigo-700"
          onClick={onPrimaryAction}
        >
          <span>New task</span>
        </button>
        <div className="h-10 w-10 overflow-hidden rounded-full border border-slate-200 bg-gradient-to-br from-asana-indigo to-indigo-500" />
      </div>
    </header>
  );
}

