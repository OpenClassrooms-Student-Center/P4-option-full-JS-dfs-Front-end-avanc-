"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiRequest, ApiError } from "@/lib/api";
import { statusLabels } from "@/lib/taskLabels";
import type { TaskStatus } from "@/types/api";
import { buildDashboardHref, type DashboardFilters } from "@/lib/dashboardNavigation";

/** Crée ou modifie une tâche et ses assignations. */
export async function saveTask(
  projectId: string,
  taskId: string | null,
  dashboardFilters: DashboardFilters | null,
  _previousState: string,
  formData: FormData
): Promise<string> {
  const title = formData.get("title");
  const description = formData.get("description");
  const status = formData.get("status");
  const priority = formData.get("priority");
  const dueDate = formData.get("dueDate");
  const assigneeIds = formData.getAll("assigneeIds");

  if (
    typeof title !== "string" ||
    title.trim().length < 2 ||
    title.trim().length > 200
  ) {
    return "Le titre doit contenir entre 2 et 200 caractères.";
  }

  if (
    typeof description !== "string" ||
    description.length > 1000
  ) {
    return "La description ne doit pas dépasser 1000 caractères.";
  }

  if (
    typeof dueDate !== "string" ||
    (dueDate && Number.isNaN(new Date(dueDate).getTime()))
  ) {
    return "Date d’échéance invalide.";
  }

  if (assigneeIds.some((id) => typeof id !== "string")) {
    return "Assignations invalides.";
  }

  const path = `/projects/${encodeURIComponent(projectId)}/tasks`;

  try {
    await apiRequest(
      taskId ? `${path}/${encodeURIComponent(taskId)}` : path,
      {
        method: taskId ? "PUT" : "POST",
        body: {
          title: title.trim(),
          description: description.trim(),
          status,
          priority,
          dueDate: dueDate
            ? new Date(dueDate).toISOString()
            : null,
          assigneeIds,
        },
      }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return error.message;
    }

    throw error;
  }

  revalidatePath("/dashboard");
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);

  redirect(dashboardFilters
    ? buildDashboardHref(dashboardFilters)
    : `/projects/${encodeURIComponent(projectId)}`);
}

/** Supprime une tâche et ses relations en cascade. */
export async function deleteTask(
  projectId: string,
  taskId: string,
  dashboardFilters: DashboardFilters | null
): Promise<string> {
  try {
    await apiRequest(
      `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
      { method: "DELETE" }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return error.message;
    }

    throw error;
  }

  revalidatePath("/dashboard");
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);

  redirect(dashboardFilters
    ? buildDashboardHref(dashboardFilters)
    : `/projects/${encodeURIComponent(projectId)}`);
}

/** Modifie uniquement le statut d'une tâche depuis le Kanban. */
export async function updateTaskStatus(
  projectId: string,
  taskId: string,
  status: TaskStatus
): Promise<string> {
  if (
    typeof projectId !== "string" ||
    typeof taskId !== "string" ||
    !projectId ||
    !taskId
  ) {
    return "Identifiants invalides.";
  }

  if (
    typeof status !== "string" ||
    !Object.hasOwn(statusLabels, status)
  ) {
    return "Statut invalide.";
  }

  try {
    await apiRequest(
      `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
      {
        method: "PUT",
        body: { status },
      }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return error.message;
    }

    throw error;
  }

  revalidatePath("/dashboard");
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);

  return "";
}