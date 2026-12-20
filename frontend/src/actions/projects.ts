"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiRequest, ApiError } from "@/lib/api";
import type { Project } from "@/types/api";

/** Crée ou modifie un projet. */
export async function saveProject(
    projectId: string | null,
    _previousState: string,
    formData: FormData
): Promise<string> {
    const name = formData.get("name");
    const description = formData.get("description");
    const contributors = formData.getAll("contributors");

    if (contributors.some((value) => typeof value !== "string")) {
        return "Liste de contributeurs invalide.";
    }

    if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 100
    ) {
        return "Le nom doit contenir entre 2 et 100 caractères.";
    }

    if (
        typeof description !== "string" ||
        description.length > 500
    ) {
        return "La description ne doit pas dépasser 500 caractères.";
    }

    let savedProjectId: string;

    try {
        const result = await apiRequest<{ project: Project }>(
            projectId
                ? `/projects/${encodeURIComponent(projectId)}`
                : "/projects",
            {
                method: projectId ? "PUT" : "POST",
                body: {
                    name: name.trim(),
                    description: description.trim(),
                    ...(projectId ? {} : { contributors }),
                },
            }
        );

        if (!result.data?.project) {
            return "Le projet n'a pas été retourné par l'API.";
        }

        savedProjectId = result.data.project.id;
    } catch (error) {
        if (error instanceof ApiError) {
            return error.message;
        }

        throw error;
    }

    revalidatePath("/projects");
    revalidatePath("/dashboard");
    revalidatePath(`/projects/${savedProjectId}`);

    redirect(`/projects/${savedProjectId}`);
}

/** Supprime un projet. */
export async function deleteProject(
    projectId: string
): Promise<string> {
    try {
        await apiRequest(
            `/projects/${encodeURIComponent(projectId)}`,
            { method: "DELETE" }
        );
    } catch (error) {
        if (error instanceof ApiError) {
            return error.message;
        }

        throw error;
    }

    revalidatePath("/projects");
    revalidatePath("/dashboard");

    redirect("/projects");
}