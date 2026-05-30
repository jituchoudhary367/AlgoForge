import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { MyProjects } from "./components/MyProjects";
import { ProjectTheory } from "./components/ProjectTheory";
import { ProjectCode } from "./components/ProjectCode";
import { ProjectExperiments } from "./components/ProjectExperiments";
import { Explore } from "./components/Explore";
import { Experiments } from "./components/Experiments";
import { Roadmap } from "./components/Roadmap";
import { Learning } from "./components/Learning";
import { Navigate } from "react-router";
import { Collaborations } from "./components/Collaborations";
import { Placeholder } from "./components/Placeholder";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "projects", Component: MyProjects },
      { path: "projects/:id/theory", Component: ProjectTheory },
      { path: "projects/:id/code", Component: ProjectCode },
      { path: "projects/:id/experiments", Component: ProjectExperiments },
      { path: "explore", Component: Explore },
      { path: "experiments", Component: Experiments },
      { path: "roadmap", Component: Roadmap },
      { path: "learning/:nodeSlug", Component: Learning },
      { path: "learning", Component: () => <Navigate to="/roadmap" /> },
      { path: "collaborations", Component: Collaborations },
      { path: "settings", Component: Placeholder },
    ],
  },
]);
