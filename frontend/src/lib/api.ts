import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ApiResponse, User } from "@/types/api";

type ApiOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Effectue une requête authentifiée vers l'API Express. */
export async function apiRequest<T = unknown>(
  path: string,
  { method = "GET", body }: ApiOptions = {}
): Promise<ApiResponse<T>> {
  const cookieStore = await cookies();
  const token = cookieStore.get("abricot_session")?.value;

  if (!token) {
    redirect("/login");
  }

  const headers = new Headers({
    Authorization: `Bearer ${token}`,
  });

  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(`${process.env.API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Le serveur est indisponible.", 503);
  }

  const result: ApiResponse<T> = await response.json();

  // Un mot de passe actuel incorrect ne rend pas la session invalide.
  if (
    response.status === 401 &&
    result.error !== "INVALID_CURRENT_PASSWORD"
  ) {
    redirect("/login");
  }

  if (!response.ok || !result.success) {
    throw new ApiError(
      result.message || "Une erreur est survenue.",
      response.status
    );
  }

  return result;
}

/** Récupère les données d'une réponse GET. */
export async function apiGet<T>(path: string): Promise<T> {
  const result = await apiRequest<T>(path);

  if (result.data === undefined) {
    throw new ApiError("Données manquantes dans la réponse.", 500);
  }

  return result.data;
}

/** Mutualise la récupération du profil pendant un rendu serveur. */
export const getCurrentUser = cache(async (): Promise<User> => {
  const { user } = await apiGet<{ user: User }>("/auth/profile");

  return user;
});