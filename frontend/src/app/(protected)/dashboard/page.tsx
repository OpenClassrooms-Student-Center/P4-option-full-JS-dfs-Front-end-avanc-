import { apiGet } from "@/lib/api";
import type { DashboardProject, Task } from "@/types/api";
import DashboardToolbar, {
  type DashboardView,
} from "@/components/dashboard/DashboardToolbar";
import TaskCard from "@/components/dashboard/TaskCard";
import KanbanBoard from "@/components/dashboard/KanbanBoard";
import ProjectTaskList from "@/components/dashboard/ProjectTaskList";

type DashboardPageProps = {
  searchParams: Promise<{
    view?: string | string[];
    includeCancelled?: string | string[];
    month?: string | string[];
  }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const params = await searchParams;

  const view: DashboardView =
    params.view === "kanban" || params.view === "projects"
      ? params.view
      : "list";

  const includeCancelled = params.includeCancelled === "true";

  const month =
    typeof params.month === "string" &&
    /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(params.month)
      ? params.month
      : new Date().toISOString().slice(0, 7);

  const query = `includeCancelled=${includeCancelled}`;

  const projects =
    view === "projects"
      ? (
          await apiGet<{ projects: DashboardProject[] }>(
            `/dashboard/projects-with-tasks?${query}`
          )
        ).projects
      : [];

  const tasks =
    view !== "projects"
      ? (
          await apiGet<{ tasks: Task[] }>(
            `/dashboard/assigned-tasks?${query}`
          )
        ).tasks
      : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">
          Tableau de bord
        </h1>

        <p className="mt-2 text-sm text-muted">
          Retrouvez les tâches qui vous sont assignées.
        </p>
      </div>

      <DashboardToolbar
        view={view}
        includeCancelled={includeCancelled}
        month={month}
      />

      {view === "list" && (
        <section aria-labelledby="assigned-tasks-title">
          <h2
            id="assigned-tasks-title"
            className="mb-5 text-lg font-semibold"
          >
            Mes tâches ({tasks.length})
          </h2>

          {tasks.length === 0 ? (
            <p>Aucune tâche ne vous est assignée.</p>
          ) : (
            <ul className="space-y-3">
              {tasks.map((task) => (
                <li key={task.id}>
                  <TaskCard task={task} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {view === "kanban" && (
        <KanbanBoard
          tasks={tasks}
          month={month}
          includeCancelled={includeCancelled}
        />
      )}

      {view === "projects" && (
        <ProjectTaskList projects={projects} />
      )}
    </div>
  );
}