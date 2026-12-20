"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiGet, apiRequest, ApiError } from "@/lib/api";
import type { User } from "@/types/api";

/** Recherche les utilisateurs par nom ou email. */
export async function searchUsers(query: string) {
  const term = query.trim();

  if (term.length < 2) {
    return [];
  }

  const { users } = await apiGet<{ users: User[] }>(
    `/users/search?query=${encodeURIComponent(term)}`
  );

  return users;
}

/** Ajoute un membre au projet. */
export async function addContributor(
  projectId: string,
  _previousState: string,
  formData: FormData
): Promise<string> {
  const email = formData.get("email");
  const role = formData.get("role") ?? "CONTRIBUTOR";

  if (typeof email !== "string" || !email.trim()) {
    return "Veuillez sélectionner un utilisateur.";
  }

  if (role !== "ADMIN" && role !== "CONTRIBUTOR") {
    return "Rôle invalide.";
  }

  try {
    await apiRequest(
      `/projects/${encodeURIComponent(projectId)}/contributors`,
      {
        method: "POST",
        body: { email, role },
      }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return error.message;
    }

    throw error;
  }

  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);

  redirect(`/projects/${projectId}`);
}

/** Retire un membre et ses assignations du projet. */
export async function removeContributor(
  projectId: string,
  userId: string
): Promise<string> {
  try {
    await apiRequest(
      `/projects/${encodeURIComponent(projectId)}/contributors/${encodeURIComponent(userId)}`,
      { method: "DELETE" }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return error.message;
    }

    throw error;
  }

  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/dashboard");

  redirect(`/projects/${projectId}`);
}