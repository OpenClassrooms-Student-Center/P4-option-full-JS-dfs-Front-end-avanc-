import Link from "next/link";
import type { DashboardProject } from "@/types/api";
import TaskCard from "./TaskCard";

type ProjectTaskListProps = {
  projects: DashboardProject[];
};

export default function ProjectTaskList({
  projects,
}: ProjectTaskListProps) {
  if (projects.length === 0) {
    return <p>Aucun projet avec des tâches assignées.</p>;
  }

  return (
    <div className="space-y-8">
      {projects.map((project) => (
        <section key={project.id} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {project.name} ({project.tasks.length})
            </h2>

            <Link
              href={`/projects/${project.id}`}
              className="text-sm text-abricot-link underline"
            >
              Voir le projet
            </Link>
          </div>

          <ul className="space-y-3">
            {project.tasks.map((task) => (
              <li key={task.id}>
                <TaskCard task={task} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}