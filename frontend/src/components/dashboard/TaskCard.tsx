import Link from "next/link";
import type { Task, TaskStatus } from "@/types/api";
import { statusLabels, priorityLabels } from "@/lib/taskLabels";
import { buildDashboardHref, type DashboardFilters } from "@/lib/dashboardNavigation";

const statusStyles: Record<TaskStatus, string> = {
    TODO: "bg-todo text-red-800",
    IN_PROGRESS: "bg-in-progress text-amber-900",
    DONE: "bg-done text-green-800",
    CANCELLED: "bg-gray-200 text-gray-700",
};


type TaskCardProps = {
    task: Task;
    compact?: boolean;
    dashboardFilters?: DashboardFilters;
};

export default function TaskCard({
    task,
    compact = false,
    dashboardFilters,
}: TaskCardProps) {
    const dueDate = task.dueDate
        ? new Intl.DateTimeFormat("fr-FR", {
            dateStyle: "long",
            timeZone: "UTC",
        }).format(new Date(task.dueDate))
        : "Non définie";

    return (
        <article
            className={`flex items-start gap-4 rounded-lg border border-outline bg-surface p-5 ${compact
                    ? "flex-col"
                    : "flex-wrap justify-between"
                }`}
        >
            <div className="space-y-2">
                <h3 className="font-semibold">{task.title}</h3>

                <p className="text-sm text-muted">
                    {task.project.name}
                </p>

                <p className="text-sm">
                    Échéance : {dueDate}
                </p>

                <p className="text-sm">
                    Priorité : {priorityLabels[task.priority]}
                </p>
            </div>

            <div className="flex flex-col items-start gap-3">
                <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[task.status]}`}
                >
                    {statusLabels[task.status]}
                </span>

                <Link
                    href={dashboardFilters
                        ? buildDashboardHref(dashboardFilters, task.id)
                        : `/projects/${task.projectId}?taskId=${task.id}`}
                    scroll={dashboardFilters ? false : undefined}
                    className="rounded-md bg-ink px-4 py-2 text-sm text-white hover:bg-neutral-700"
                    aria-label={`Voir la tâche : ${task.title}`}
                >
                    Voir la tâche
                </Link>
            </div>
        </article>
    );
}