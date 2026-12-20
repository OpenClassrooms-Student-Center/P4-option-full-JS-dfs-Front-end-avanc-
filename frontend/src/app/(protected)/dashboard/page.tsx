import { apiGet, ApiError, getCurrentUser } from "@/lib/api";
import {
  readDashboardFilters,
  buildDashboardHref,
} from "@/lib/dashboardNavigation";
import type { DashboardProject, Project, Task } from "@/types/api";
import DashboardToolbar from "@/components/dashboard/DashboardToolbar";
import TaskCard from "@/components/dashboard/TaskCard";
import KanbanBoard from "@/components/dashboard/KanbanBoard";
import ProjectTaskList from "@/components/dashboard/ProjectTaskList";
import TaskForm from "@/components/tasks/TaskForm";
import Modal from "@/components/ui/Modal";

type DashboardPageProps = {
  searchParams: Promise<{
    view?: string | string[];
    includeCancelled?: string | string[];
    month?: string | string[];
    taskId?: string | string[];
  }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const params = await searchParams;

  const dashboardFilters = readDashboardFilters(params);
  const { view, includeCancelled } = dashboardFilters;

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

  const availableTasks =
    view === "projects"
      ? projects.flatMap((project) => project.tasks)
      : tasks;

  const taskId =
    typeof params.taskId === "string" ? params.taskId : null;

  // Recherche uniquement dans les tâches accessibles du dashboard.
  const selectedTask = availableTasks.find(
    (task) => task.id === taskId
  );

  // Récupère les membres du projet et le rôle de l'utilisateur.
  const modalData = selectedTask
    ? await Promise.all([
        getCurrentUser(),
        apiGet<{ project: Project }>(
          `/projects/${encodeURIComponent(selectedTask.projectId)}`
        ),
      ]).catch((error: unknown) => {
        if (
          error instanceof ApiError &&
          (error.status === 403 || error.status === 404)
        ) {
          return null;
        }

        throw error;
      })
    : null;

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

      <DashboardToolbar {...dashboardFilters} />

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
                  <TaskCard
                    task={task}
                    dashboardFilters={dashboardFilters}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {view === "kanban" && (
        <KanbanBoard
          tasks={tasks}
          dashboardFilters={dashboardFilters}
        />
      )}

      {view === "projects" && (
        <ProjectTaskList
          projects={projects}
          dashboardFilters={dashboardFilters}
        />
      )}

      {selectedTask && modalData && (
        <TaskForm
          key={selectedTask.id}
          task={selectedTask}
          project={modalData[1].project}
          currentUserId={modalData[0].id}
          dashboardFilters={dashboardFilters}
        />
      )}

      {taskId && (!selectedTask || !modalData) && (
        <Modal
          title="Tâche indisponible"
          closeHref={buildDashboardHref(dashboardFilters)}
        >
          <p>
            Cette tâche ne fait plus partie des tâches disponibles
            dans votre tableau de bord.
          </p>
        </Modal>
      )}
    </div>
  );
}