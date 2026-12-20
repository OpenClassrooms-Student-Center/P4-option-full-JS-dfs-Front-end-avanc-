"use client";

import {
  useState,
  useTransition,
  useEffect,
  useRef,
} from "react";
import type { Task, TaskStatus } from "@/types/api";
import { updateTaskStatus } from "@/actions/tasks";
import { statusLabels } from "@/lib/taskLabels";
import TaskCard from "./TaskCard";
import type { DashboardFilters } from "@/lib/dashboardNavigation";

type KanbanBoardProps = {
  tasks: Task[];
  dashboardFilters: DashboardFilters;
};

const columns: { status: TaskStatus; label: string }[] = [
  { status: "TODO", label: "À faire" },
  { status: "IN_PROGRESS", label: "En cours" },
  { status: "DONE", label: "Terminées" },
  { status: "CANCELLED", label: "Annulées" },
];

export default function KanbanBoard({
  tasks,
  dashboardFilters,
}: KanbanBoardProps) {
  const { month, includeCancelled } = dashboardFilters;
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(
    null
  );

  const [activeColumn, setActiveColumn] = useState<TaskStatus | null>(
    null
  );

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const focusTargetId = useRef<string | null>(null);

  const monthlyTasks = tasks.filter((task) =>
    task.dueDate?.startsWith(`${month}-`)
  );

  const visibleColumns = columns.filter(
    ({ status }) => status !== "CANCELLED" || includeCancelled
  );

  const draggedTask = monthlyTasks.find(
    (task) => task.id === draggedTaskId
  );

  /**
   * Restaure le focus après un déplacement effectué
   * avec le formulaire plutôt qu'à la souris.
   */
  useEffect(() => {
    if (!isPending && focusTargetId.current) {
      document.getElementById(focusTargetId.current)?.focus();
      focusTargetId.current = null;
    }
  }, [isPending]);

  function clearDrag() {
    setDraggedTaskId(null);
    setActiveColumn(null);
  }

  /**
   * Enregistre le nouveau statut de la tâche.
   * Les données du serveur restent la source de vérité.
   */
  function moveTask(
    task: Task,
    status: TaskStatus,
    restoreFocus = false
  ) {
    if (isPending || task.status === status) {
      return;
    }

    setError("");
    setMessage("");

    if (restoreFocus) {
      focusTargetId.current = `kanban-status-${task.id}`;
    }

    startTransition(async () => {
      try {
        const result = await updateTaskStatus(
          task.projectId,
          task.id,
          status
        );

        if (result) {
          setError(result);
          return;
        }

        setMessage(
          `« ${task.title} » : ${statusLabels[status]}.`
        );
      } catch {
        setError("Impossible de déplacer la tâche.");
      }
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Glissez les tâches entre les colonnes ou utilisez le
        formulaire de changement de statut.
      </p>

      <div role="status" className="text-sm text-green-700">
        {isPending ? "Déplacement en cours..." : message}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <div
        aria-busy={isPending}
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

          const isActive = activeColumn === status;

          return (
            <section
              key={status}
              aria-labelledby={`kanban-column-${status}`}
              onDragOver={(event) => {
                if (
                  !draggedTask ||
                  draggedTask.status === status ||
                  isPending
                ) {
                  return;
                }

                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setActiveColumn(status);
              }}
              onDragLeave={(event) => {
                if (
                  event.relatedTarget instanceof Node &&
                  event.currentTarget.contains(event.relatedTarget)
                ) {
                  return;
                }

                setActiveColumn(null);
              }}
              onDrop={(event) => {
                event.preventDefault();

                const taskId = event.dataTransfer.getData(
                  "text/plain"
                );

                const task = monthlyTasks.find(
                  (item) => item.id === taskId
                );

                clearDrag();

                if (task && task.id === draggedTaskId) {
                  moveTask(task, status);
                }
              }}
              className={`min-h-40 min-w-0 space-y-4 rounded-lg
                border-2 p-4 transition-colors ${
                  isActive
                    ? "border-dashed border-abricot bg-abricot-light"
                    : "border-transparent bg-gray-100"
                }`}
            >
              <h2
                id={`kanban-column-${status}`}
                className="font-semibold"
              >
                {label} ({columnTasks.length})
              </h2>

              {columnTasks.length === 0 ? (
                <p className="text-sm text-muted">
                  Aucune tâche
                </p>
              ) : (
                <ul className="space-y-5">
                  {columnTasks.map((task) => (
                    <li key={task.id} className="space-y-2">
                      <div
                        draggable={!isPending}
                        onDragStart={(event) => {
                          if (
                            isPending ||
                            event.target !== event.currentTarget
                          ) {
                            event.preventDefault();
                            return;
                          }

                          event.dataTransfer.effectAllowed = "move";

                          event.dataTransfer.setData(
                            "text/plain",
                            task.id
                          );

                          setDraggedTaskId(task.id);
                          setActiveColumn(null);
                        }}
                        onDragEnd={clearDrag}
                        className={`cursor-grab active:cursor-grabbing ${
                          draggedTaskId === task.id
                            ? "opacity-50"
                            : ""
                        }`}
                      >
                        <TaskCard task={task} compact dashboardFilters={dashboardFilters} />
                      </div>

                      {/* Alternative au glisser-déposer. */}
                      <form
                        className="flex flex-wrap gap-2"
                        onSubmit={(event) => {
                          event.preventDefault();

                          const formData = new FormData(
                            event.currentTarget
                          );

                          const targetStatus = visibleColumns.find(
                            (column) =>
                              column.status === formData.get("status")
                          )?.status;

                          event.currentTarget.reset();

                          if (targetStatus) {
                            moveTask(task, targetStatus, true);
                          }
                        }}
                      >
                        <label
                          htmlFor={`kanban-status-${task.id}`}
                          className="sr-only"
                        >
                          Changer le statut de {task.title}
                        </label>

                        <select
                          id={`kanban-status-${task.id}`}
                          name="status"
                          defaultValue=""
                          required
                          disabled={isPending}
                          className="min-w-0 flex-1 rounded-md border
                            border-field-border bg-surface p-2 text-sm
                            disabled:opacity-50"
                        >
                          <option value="" disabled>
                            Changer le statut
                          </option>

                          {visibleColumns
                            .filter(
                              (column) =>
                                column.status !== task.status
                            )
                            .map((column) => (
                              <option
                                key={column.status}
                                value={column.status}
                              >
                                {statusLabels[column.status]}
                              </option>
                            ))}
                        </select>

                        <button
                          type="submit"
                          disabled={isPending}
                          aria-label={`Déplacer la tâche : ${task.title}`}
                          className="cursor-pointer rounded-md bg-ink
                            px-3 py-2 text-sm text-white
                            hover:bg-neutral-700 disabled:opacity-50"
                        >
                          Déplacer
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}