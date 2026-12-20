import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ApiResponse, User } from "@/types/api";

/**
 * Effectue une requête GET authentifiée
 * auprès de l'API Express depuis le serveur Next.js.
 */
export async function apiGet<T>(path: string): Promise<T> {
  const cookieStore = await cookies();
  const token = cookieStore.get("abricot_session")?.value;

  if (!token) {
    redirect("/login");
  }

  const response = await fetch(
    `${process.env.API_URL}${path}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  if (response.status === 401) {
    redirect("/login");
  }

  const result: ApiResponse<T> = await response.json();

  if (!response.ok || !result.success || result.data === undefined) {
    throw new Error(result.message || "Erreur de communication avec l'API.");
  }

  return result.data;
}

/** Récupère le profil de l'utilisateur connecté. */
export async function getCurrentUser(): Promise<User> {
  const { user } = await apiGet<{ user: User }>("/auth/profile");

  return user;
}