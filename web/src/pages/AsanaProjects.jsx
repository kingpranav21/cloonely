import { useMemo, useState } from "react";

const priorityStyles = {
  Low: "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30",
  Medium: "bg-amber-500/20 text-amber-200 border border-amber-500/30",
  High: "bg-rose-500/20 text-rose-200 border border-rose-500/30"
};

const statusStyles = {
  "On track": "bg-sky-500/20 text-sky-200 border border-sky-400/30",
  "At risk": "bg-amber-500/20 text-amber-200 border border-amber-500/30",
  "Off track": "bg-rose-500/20 text-rose-200 border border-rose-500/30"
};

const avatarMap = {
  "Pranav Ahuja": { initials: "PA", color: "bg-pink-500" },
  "Pranav Ahuja (Design)": { initials: "PA", color: "bg-purple-500" },
  "Design": { initials: "DE", color: "bg-indigo-500" },
  "Finance": { initials: "FI", color: "bg-teal-500" },
  "Team": { initials: "TM", color: "bg-blue-500" }
};

const projectSections = [
  {
    id: "todo",
    title: "To do",
    tasks: [
      {
        id: "todo-1",
        name: "Draft project brief",
        assignee: "Pranav Ahuja",
        due: "Today – Nov 18",
        priority: "Low",
        status: "On track"
      },
      {
        id: "todo-2",
        name: "Schedule kickoff meeting",
        assignee: "Pranav Ahuja",
        due: "Nov 17 – 19",
        priority: "Medium",
        status: "At risk"
      },
      {
        id: "todo-3",
        name: "Share timeline with teammates",
        assignee: "Team",
        due: "Nov 18 – 20",
        priority: "High",
        status: "Off track"
      }
    ]
  },
  {
    id: "doing",
    title: "Doing",
    tasks: []
  },
  {
    id: "done",
    title: "Done",
    tasks: []
  }
];

const navigationTabs = [
  "Overview",
  "List",
  "Board",
  "Timeline",
  "Dashboard",
  "Calendar",
  "Workflow",
  "Messages",
  "Files"
];

const toolbarActions = ["Filter", "Sort", "Group", "Options"];

function AssigneePill({ name }) {
  const config = avatarMap[name] || {
    initials: name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    color: "bg-slate-600"
  };

  return (
    <div className="flex items-center gap-2">
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold text-white ${config.color}`}
      >
        {config.initials}
      </span>
      <span className="text-sm text-slate-200">{name.replace(" (Design)", "")}</span>
    </div>
  );
}

export default function AsanaProjects() {
  const [expandedSections] = useState(() =>
    projectSections.reduce((acc, section) => ({ ...acc, [section.id]: true }), {})
  );

  const rows = useMemo(() => projectSections, []);

  return (
    <div className="rounded-3xl border border-slate-800 bg-[#1f1f24] text-slate-200 shadow-2xl overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-lg bg-gradient-to-br from-asana-indigo via-indigo-500 to-purple-500" />
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>Projects</span>
              <span>›</span>
              <span className="text-slate-100">Cross-functional project plan</span>
            </div>
            <div className="mt-1 flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-white">Cross-functional project plan</h1>
              <button type="button" className="text-slate-500 hover:text-white" aria-label="Add to favorites">
                ☆
              </button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {["PA", "AG", "JS"].map((initials, index) => (
              <div
                key={initials}
                className={`flex h-8 w-8 items-center justify-center rounded-full border border-slate-900 text-xs font-semibold text-white ${
                  ["bg-pink-500", "bg-indigo-500", "bg-teal-500"][index % 3]
                }`}
              >
                {initials}
              </div>
            ))}
          </div>
          <button
            type="button"
            className="rounded-full bg-asana-indigo px-4 py-2 text-sm font-medium text-white shadow hover:bg-indigo-700"
          >
            Share
          </button>
          <button
            type="button"
            className="rounded-full border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-700"
          >
            Customize
          </button>
        </div>
      </header>

      <nav className="flex flex-wrap items-center gap-2 border-b border-slate-800 px-6 py-3 text-sm text-slate-400">
        {navigationTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={`rounded-full px-3 py-1.5 transition ${
              tab === "List" ? "bg-slate-700 text-white" : "hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-6 py-3 text-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-md bg-asana-indigo px-3 py-1.5 text-sm font-medium text-white shadow hover:bg-indigo-600"
          >
            <span className="text-lg leading-none">＋</span>
            <span>Add task</span>
          </button>
          <button
            type="button"
            aria-label="Add task options"
            className="rounded-md border border-slate-600 px-2 py-1.5 text-slate-300 hover:bg-slate-700"
          >
            ▾
          </button>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          {toolbarActions.map((action) => (
            <button
              key={action}
              type="button"
              className="rounded-md border border-slate-600 px-2.5 py-1 hover:text-white hover:border-slate-500"
            >
              {action}
            </button>
          ))}
          <button
            type="button"
            className="rounded-md border border-slate-600 px-2.5 py-1 hover:text-white hover:border-slate-500"
            aria-label="Search"
          >
            🔍
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-800 text-sm">
          <thead>
            <tr className="bg-[#1a1a1f] text-xs uppercase tracking-wide text-slate-400">
              <th scope="col" className="px-6 py-3 text-left font-semibold text-slate-300">
                Name
              </th>
              <th scope="col" className="px-6 py-3 text-left font-semibold">
                Assignee
              </th>
              <th scope="col" className="px-6 py-3 text-left font-semibold">
                Due date
              </th>
              <th scope="col" className="px-6 py-3 text-left font-semibold">
                Priority
              </th>
              <th scope="col" className="px-6 py-3 text-left font-semibold">
                Status
              </th>
              <th scope="col" className="px-6 py-3 text-left font-semibold">+</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-[#1f1f24]">
            {rows.map((section) => (
              <SectionRows key={section.id} section={section} expanded={expandedSections[section.id]} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SectionRows({ section, expanded }) {
  const tasks = expanded ? section.tasks : [];

  return (
    <>
      <tr className="bg-[#141419] text-xs uppercase tracking-wide text-slate-400">
        <td colSpan={6} className="px-6 py-3">
          <div className="flex items-center gap-2">
            <span>▾</span>
            <span>{section.title}</span>
          </div>
        </td>
      </tr>
      {tasks.map((task) => (
        <tr key={task.id} className="hover:bg-[#26262d]/80">
          <td className="px-6 py-3 text-slate-100">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full border border-slate-500"></span>
              <span>{task.name}</span>
            </div>
          </td>
          <td className="px-6 py-3">
            <AssigneePill name={task.assignee} />
          </td>
          <td className="px-6 py-3 text-slate-300">{task.due}</td>
          <td className="px-6 py-3">
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
              priorityStyles[task.priority] || "bg-slate-600/30 text-slate-200 border border-slate-600/40"
            }`}
            >
              {task.priority}
            </span>
          </td>
          <td className="px-6 py-3">
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
              statusStyles[task.status] || "bg-slate-600/30 text-slate-200 border border-slate-600/40"
            }`}
            >
              {task.status}
            </span>
          </td>
          <td className="px-6 py-3 text-slate-600">⋯</td>
        </tr>
      ))}
      <tr>
        <td colSpan={6} className="px-6 py-3 text-sm italic text-slate-500 hover:text-slate-300">
          + Add task...
        </td>
      </tr>
    </>
  );
}
