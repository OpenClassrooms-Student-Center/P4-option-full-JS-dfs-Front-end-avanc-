"use client";

import { useState } from "react";
import Link from "next/link";
import TaskCard from "@/components/dashboard/TaskCard";
import type { Task } from "@/types/api";

export default function ProjectTasks({
  projectId,
  tasks,
}: {
  projectId: string;
  tasks: Task[];
}) {
  const [includeCancelled, setIncludeCancelled] = useState(false);

  const visibleTasks = tasks.filter(
    (task) => includeCancelled || task.status !== "CANCELLED"
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">
          Tâches ({visibleTasks.length})
        </h2>

        <Link
          href={`/projects/${projectId}?modal=create-task`}
          className="rounded-md bg-ink px-4 py-2 text-sm text-white
            hover:bg-neutral-700"
        >
          + Créer une tâche
        </Link>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={includeCancelled}
          onChange={(event) =>
            setIncludeCancelled(event.target.checked)
          }
          className="size-4 accent-abricot"
        />
        Afficher les tâches annulées
      </label>

      {visibleTasks.length === 0 ? (
        <p>Aucune tâche à afficher.</p>
      ) : (
        <ul className="space-y-3">
          {visibleTasks.map((task) => (
            <li key={task.id}>
              <TaskCard task={task} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}