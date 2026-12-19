"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type LoginResponse = {
  success: boolean;
  message: string;
  data?: {
    token: string;
  };
};

/**
 * Authentifie l'utilisateur auprès de l'API Express
 * et conserve le JWT dans un cookie HttpOnly.
 */
export async function login(
  _previousState: string,
  formData: FormData
): Promise<string> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Veuillez remplir tous les champs.";
  }

  try {
    const response = await fetch(
      `${process.env.API_URL}/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
        cache: "no-store",
      }
    );

    const result: LoginResponse = await response.json();

    if (!response.ok || !result.success) {
      return result.message || "Impossible de se connecter.";
    }

    const token = result.data?.token;

    if (typeof token !== "string" || !token) {
      return "Token d'authentification manquant.";
    }

    const cookieStore = await cookies();

    cookieStore.set("abricot_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

  } catch {
    return "Le serveur est actuellement indisponible.";
  }

  redirect("/dashboard");
}

/**
 * Supprime la session utilisateur et redirige
 * vers la page de connexion.
 */
export async function logout() {
  const cookieStore = await cookies();

  cookieStore.delete("abricot_session");

  redirect("/login");
}