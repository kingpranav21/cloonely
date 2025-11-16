import { useMemo, useState } from "react";
import TaskList from "../components/asana/TaskList.jsx";

const tabConfig = {
  today: [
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
      title: "Sync with design on hero imagery",
      assignee: "Design",
      project: "Campaign launch",
      due: "Today",
      status: "At risk"
    }
  ],
  upcoming: [
    {
      id: "task-3",
      title: "Prepare leadership update",
      assignee: "You",
      project: "Campaign launch",
      due: "Tomorrow",
      status: "On track"
    },
    {
      id: "task-4",
      title: "Review Q4 budget",
      assignee: "Finance",
      project: "Planning",
      due: "Friday",
      status: "On track"
    }
  ],
  later: [
    {
      id: "task-5",
      title: "Collect customer testimonials",
      assignee: "CX",
      project: "Advocacy program",
      due: "Next week",
      status: "On track"
    }
  ]
};

const tabs = [
  { id: "today", label: "Today" },
  { id: "upcoming", label: "Upcoming" },
  { id: "later", label: "Later" }
];

export default function AsanaTasks() {
  const [activeTab, setActiveTab] = useState("today");

  const tasks = useMemo(() => tabConfig[activeTab] ?? [], [activeTab]);

  return (
    <div className="space-y-8">
      <section className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My tasks</h1>
          <p className="text-sm text-slate-500">
            Organise personal work with sections for Today, Upcoming, and Later.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <span>Sort</span>
            <span aria-hidden="true">▾</span>
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full bg-asana-indigo px-4 py-2 text-sm font-medium text-white shadow hover:bg-indigo-700"
          >
            Add task
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
          <div className="flex items-center gap-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-asana-indigo text-white shadow"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-700">
              ● On track
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-600">
              ● At risk
            </span>
          </div>
        </div>
        <div className="p-5">
          <TaskList tasks={tasks} title={tabs.find((tab) => tab.id === activeTab)?.label ?? "Tasks"} />
        </div>
      </section>
    </div>
  );
}
