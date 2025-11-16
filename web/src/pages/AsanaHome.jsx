import TaskList from "../components/asana/TaskList.jsx";
import ProjectCard from "../components/asana/ProjectCard.jsx";

const spotlightProjects = [
  {
    id: "proj-1",
    name: "Cross-functional project plan",
    description: "Coordinate workstreams across marketing, product, and ops.",
    status: "On track",
    owner: "Alex Garcia",
    updated: "2h ago"
  },
  {
    id: "proj-2",
    name: "Campaign launch",
    description: "Prep assets and approvals for the Q4 announcement.",
    status: "At risk",
    owner: "Sara Park",
    updated: "1d ago"
  }
];

const focusCards = [
  {
    id: "focus-1",
    title: "Stay focused",
    description: "View all upcoming tasks across your projects in one list.",
    action: "Go to My tasks",
    accent: "from-asana-indigo via-indigo-500 to-purple-500"
  },
  {
    id: "focus-2",
    title: "Build a new project",
    description: "Start with a template or create a project from scratch.",
    action: "New project",
    accent: "from-orange-400 via-pink-500 to-rose-500"
  }
];

const taskData = [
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
    title: "Share creative moodboard",
    assignee: "Design",
    project: "Campaign launch",
    due: "Tomorrow",
    status: "At risk"
  },
  {
    id: "task-3",
    title: "Approve stakeholder list",
    assignee: "Marketing",
    project: "Campaign launch",
    due: "Fri",
    status: "On track"
  }
];

export default function AsanaHome() {
  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-2">
        {focusCards.map((card) => (
          <article
            key={card.id}
            className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow ${card.id === "focus-1" ? "md:col-span-2 lg:col-span-1" : ""}`}
          >
            <div
              className={`inline-flex items-center rounded-full bg-gradient-to-r ${card.accent} px-3 py-1 text-xs font-semibold text-white`}
            >
              Suggested
            </div>
            <h2 className="mt-4 text-2xl font-semibold text-slate-900">{card.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{card.description}</p>
            <button
              type="button"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-asana-indigo px-4 py-2 text-sm font-medium text-white shadow hover:bg-indigo-700"
            >
              {card.action}
              <span aria-hidden="true">→</span>
            </button>
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <header className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Pinned projects</h3>
            <p className="text-sm text-slate-500">High-priority work surfaced from your teams.</p>
          </div>
          <button type="button" className="text-sm font-medium text-asana-indigo hover:underline">
            View all
          </button>
        </header>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {spotlightProjects.map((project) => (
            <ProjectCard key={project.id} {...project} />
          ))}
        </div>
      </section>

      <TaskList tasks={taskData} title="My tasks" />
    </div>
  );
}
