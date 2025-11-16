import { useEffect, useMemo, useState } from "react";
import Sidebar from "./components/asana/Sidebar.jsx";
import TopBar from "./components/asana/TopBar.jsx";
import AsanaHome from "./pages/AsanaHome.jsx";
import AsanaProjects from "./pages/AsanaProjects.jsx";
import AsanaTasks from "./pages/AsanaTasks.jsx";

const views = {
  home: {
    label: "Home",
    component: AsanaHome,
    topbarTitle: "Home",
    topbarVariant: "light",
    theme: "light",
    showTopBar: true
  },
  projects: {
    label: "Projects",
    component: AsanaProjects,
    topbarTitle: "Cross-functional project plan",
    topbarVariant: "dark",
    theme: "dark",
    showTopBar: false
  },
  tasks: {
    label: "My tasks",
    component: AsanaTasks,
    topbarTitle: "My tasks",
    topbarVariant: "light",
    theme: "light",
    showTopBar: true
  }
};

const viewToPath = {
  home: "/",
  projects: "/projects",
  tasks: "/tasks"
};

function pathToView(pathname = "/") {
  const match = Object.entries(viewToPath).find(([, path]) => path === pathname);
  return match ? match[0] : "home";
}

export default function App() {
  const [activeView, setActiveView] = useState(() =>
    typeof window !== "undefined" ? pathToView(window.location.pathname) : "home"
  );

  const sections = useMemo(
    () =>
      Object.entries(views).map(([key, value]) => ({
        id: key,
        label: value.label
      })),
    []
  );

  const viewConfig = views[activeView];
  const ActiveComponent = viewConfig.component;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handlePopState = () => {
      setActiveView(pathToView(window.location.pathname));
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleSelect = (view) => {
    setActiveView(view);
    if (typeof window !== "undefined") {
      const nextPath = viewToPath[view] ?? "/";
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, "", nextPath);
      }
    }
  };

  return (
    <div
      className={`h-screen w-full flex antialiased ${
        viewConfig.theme === "dark" ? "bg-[#08080d] text-slate-200" : "bg-slate-100 text-slate-900"
      }`}
    >
      <Sidebar sections={sections} active={activeView} onSelect={handleSelect} data-testid="asana-sidebar" />
      <div className="flex-1 flex flex-col min-w-0">
        {viewConfig.showTopBar !== false && (
          <TopBar
            title={viewConfig.topbarTitle}
            variant={viewConfig.topbarVariant}
            onPrimaryAction={() => window.alert("Action coming soon.")}
          />
        )}
        <main
          className={`flex-1 overflow-auto px-8 py-6 ${
            viewConfig.theme === "dark" ? "bg-[#11121a]" : "bg-slate-50"
          }`}
        >
          <ActiveComponent />
        </main>
      </div>
    </div>
  );
}

