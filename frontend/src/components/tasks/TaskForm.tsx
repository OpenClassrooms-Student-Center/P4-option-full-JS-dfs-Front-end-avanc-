"use client";

import { useActionState, useState } from "react";
import { saveTask, deleteTask } from "@/actions/tasks";
import { buildDashboardHref, type DashboardFilters } from "@/lib/dashboardNavigation";
import { statusLabels, priorityLabels } from "@/lib/taskLabels";
import type { Project, Task } from "@/types/api";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import TaskComments from "./TaskComments";

const fieldClass = "w-full rounded-md border border-field-border bg-surface p-3";

function DeleteTaskForm({ task, dashboardFilters }: {
    task: Task;
    dashboardFilters?: DashboardFilters;
}) {
    const [message, formAction, isPending] = useActionState(
        deleteTask.bind(null, task.projectId, task.id, dashboardFilters ?? null),
        ""
    );

    return (
        <form
            action={formAction}
            onSubmit={(event) => {
                if (
                    !window.confirm(
                        "Supprimer définitivement cette tâche et ses commentaires ?"
                    )
                ) {
                    event.preventDefault();
                }
            }}
            className="space-y-2"
        >
            <button
                type="submit"
                disabled={isPending}
                className="cursor-pointer rounded-md border border-red-700
          px-4 py-2 text-sm text-red-700 disabled:opacity-50"
            >
                {isPending ? "Suppression..." : "Supprimer la tâche"}
            </button>

            {message && (
                <p role="alert" className="text-sm text-red-700">
                    {message}
                </p>
            )}
        </form>
    );
}

export default function TaskForm({
    project,
    task,
    currentUserId,
    dashboardFilters,
}: {
    project: Project;
    task?: Task;
    currentUserId: string;
    dashboardFilters?: DashboardFilters;
}) {
    const [title, setTitle] = useState(task?.title ?? "");
    const [description, setDescription] = useState(
        task?.description ?? ""
    );
    const [status, setStatus] = useState<string>(
        task?.status ?? "TODO"
    );
    const [priority, setPriority] = useState<string>(
        task?.priority ?? "MEDIUM"
    );
    const [dueDate, setDueDate] = useState(
        task?.dueDate?.slice(0, 10) ?? ""
    );
    const [assigneeIds, setAssigneeIds] = useState(
        task?.assignees.map((assignee) => assignee.userId) ?? []
    );

    const [message, formAction, isPending] = useActionState(
        saveTask.bind(null, project.id, task?.id ?? null, dashboardFilters ?? null),
        ""
    );

    const members = [
        project.owner,
        ...project.members.map((member) => member.user),
    ];

    return (
        <Modal
            title={task ? "Détail de la tâche" : "Créer une tâche"}
            closeHref={dashboardFilters
                ? buildDashboardHref(dashboardFilters)
                : `/projects/${project.id}`}
        >
            <form action={formAction} className="space-y-5">
                <Input
                    id="task-title"
                    name="title"
                    label="Titre"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    required
                    minLength={2}
                    maxLength={200}
                />

                <div className="space-y-1">
                    <label htmlFor="task-description" className="text-sm">
                        Description
                    </label>

                    <textarea
                        id="task-description"
                        name="description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        maxLength={1000}
                        rows={4}
                        className={fieldClass}
                    />
                </div>

                <div className="space-y-1">
                    <label htmlFor="task-status" className="text-sm">
                        Statut
                    </label>

                    <select
                        id="task-status"
                        name="status"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        className={fieldClass}
                    >
                        {Object.entries(statusLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-1">
                    <label htmlFor="task-priority" className="text-sm">
                        Priorité
                    </label>

                    <select
                        id="task-priority"
                        name="priority"
                        value={priority}
                        onChange={(event) => setPriority(event.target.value)}
                        className={fieldClass}
                    >
                        {Object.entries(priorityLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                <Input
                    id="task-due-date"
                    name="dueDate"
                    label="Date d’échéance"
                    type="date"
                    value={dueDate}
                    onChange={(event) => setDueDate(event.target.value)}
                />

                <fieldset className="space-y-3">
                    <legend className="mb-2 font-semibold">
                        Utilisateurs assignés
                    </legend>

                    {members.map((user) => (
                        <label
                            key={user.id}
                            className="flex cursor-pointer items-center gap-3 text-sm"
                        >
                            <input
                                type="checkbox"
                                name="assigneeIds"
                                value={user.id}
                                checked={assigneeIds.includes(user.id)}
                                onChange={(event) => {
                                    const checked = event.target.checked;

                                    setAssigneeIds((previous) =>
                                        checked
                                            ? [...previous, user.id]
                                            : previous.filter((id) => id !== user.id)
                                    );
                                }}
                                className="size-4 accent-abricot"
                            />

                            {user.name || user.email}
                        </label>
                    ))}
                </fieldset>

                {message && (
                    <p role="alert" className="text-sm text-red-700">
                        {message}
                    </p>
                )}

                <Button type="submit" disabled={isPending}>
                    {isPending
                        ? "Enregistrement..."
                        : task
                            ? "Enregistrer les modifications"
                            : "Créer la tâche"}
                </Button>
            </form>

      {task && (
        <div className="mt-6 space-y-6 border-t border-outline pt-5">
          <DeleteTaskForm task={task} dashboardFilters={dashboardFilters} />

          <TaskComments
            task={task}
            currentUserId={currentUserId}
            isAdmin={project.userRole === "ADMIN"}
          />
        </div>
      )}
    </Modal>
  );
}