const defaultTasks = [
  {
    id: "task-1",
    title: "Draft project brief",
    assignee: "You",
    project: "Cross-functional project plan",
    due: "Today",
    status: "On track"
  },
  {
    id: "task-2",
    title: "Schedule kickoff meeting",
    assignee: "Agent",
    project: "Launch marketing campaign",
    due: "Tomorrow",
    status: "At risk"
  },
  {
    id: "task-3",
    title: "Review Q4 budget",
    assignee: "Finance",
    project: "Annual planning",
    due: "Fri",
    status: "On track"
  }
];

const statusColors = {
  "On track": "bg-emerald-100 text-emerald-600",
  "At risk": "bg-amber-100 text-amber-600",
  Blocked: "bg-rose-100 text-rose-600"
};

export default function TaskList({ tasks = defaultTasks, title = "My tasks" }) {
  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      <header className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50">
        <h2 className="text-sm font-semibold tracking-wide uppercase text-slate-500">{title}</h2>
        <button type="button" className="text-xs font-medium text-asana-indigo hover:underline">
          View list
        </button>
      </header>
      <ul className="divide-y divide-slate-100">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50 transition"
            data-testid="asana-task-row"
          >
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-asana-indigo/80" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900">{task.title}</p>
              <p className="text-xs text-slate-500">
                {task.project} · Assigned to <span className="font-medium text-slate-600">{task.assignee}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                  statusColors[task.status] || "bg-slate-100 text-slate-500"
                }`}
              >
                {task.status}
              </span>
              <span className="text-xs font-medium text-slate-500">{task.due}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

