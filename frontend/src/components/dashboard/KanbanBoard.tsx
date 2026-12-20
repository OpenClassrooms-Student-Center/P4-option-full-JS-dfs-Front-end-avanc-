import type { Task, TaskStatus } from "@/types/api";
import TaskCard from "./TaskCard";

type KanbanBoardProps = {
  tasks: Task[];
  month: string;
  includeCancelled: boolean;
};

const columns: { status: TaskStatus; label: string }[] = [
  { status: "TODO", label: "À faire" },
  { status: "IN_PROGRESS", label: "En cours" },
  { status: "DONE", label: "Terminées" },
  { status: "CANCELLED", label: "Annulées" },
];

export default function KanbanBoard({
  tasks,
  month,
  includeCancelled,
}: KanbanBoardProps) {
  const monthlyTasks = tasks.filter((task) =>
    task.dueDate?.startsWith(`${month}-`)
  );

  const visibleColumns = columns.filter(
    ({ status }) => status !== "CANCELLED" || includeCancelled
  );

  return (
    <div
      className={`grid grid-cols-1 gap-5 md:grid-cols-2 ${
        includeCancelled
          ? "xl:grid-cols-4"
          : "lg:grid-cols-3"
      }`}
    >
      {visibleColumns.map(({ status, label }) => {
        const columnTasks = monthlyTasks.filter(
          (task) => task.status === status
        );

        return (
          <section
            key={status}
            className="min-w-0 space-y-4 rounded-lg bg-gray-100 p-4"
          >
            <h2 className="font-semibold">
              {label} ({columnTasks.length})
            </h2>

            {columnTasks.length === 0 ? (
              <p className="text-sm text-muted">
                Aucune tâche
              </p>
            ) : (
              <ul className="space-y-3">
                {columnTasks.map((task) => (
                  <li key={task.id}>
                    <TaskCard task={task} compact />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}