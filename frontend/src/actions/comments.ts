"use server";

import { revalidatePath } from "next/cache";
import { apiRequest, ApiError } from "@/lib/api";

export type CommentActionState = {
  success: boolean;
  message: string;
};

/** Crée ou modifie un commentaire. */
export async function saveComment(
  projectId: string,
  taskId: string,
  commentId: string | null,
  formData: FormData
): Promise<CommentActionState> {
  const content = formData.get("content");

  if (
    typeof content !== "string" ||
    !content.trim() ||
    content.trim().length > 2000
  ) {
    return {
      success: false,
      message: "Le commentaire doit contenir entre 1 et 2000 caractères.",
    };
  }

  const path = `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments`;

  try {
    await apiRequest(
      commentId
        ? `${path}/${encodeURIComponent(commentId)}`
        : path,
      {
        method: commentId ? "PUT" : "POST",
        body: { content: content.trim() },
      }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        success: false,
        message: error.message,
      };
    }

    throw error;
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/dashboard");

  return {
    success: true,
    message: commentId
      ? "Commentaire modifié."
      : "Commentaire ajouté.",
  };
}

/** Supprime un commentaire. */
export async function deleteComment(
  projectId: string,
  taskId: string,
  commentId: string
): Promise<CommentActionState> {
  try {
    await apiRequest(
      `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments/${encodeURIComponent(commentId)}`,
      { method: "DELETE" }
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        success: false,
        message: error.message,
      };
    }

    throw error;
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/dashboard");

  return {
    success: true,
    message: "Commentaire supprimé.",
  };
}