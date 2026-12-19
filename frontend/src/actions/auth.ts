"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type AuthResponse = {
  success: boolean;
  message: string;
  data?: {
    token?: string;
    errors?: {
      field: string;
      message: string;
    }[];
  };
};

/**
 * Envoie les identifiants à l'API Express
 * et initialise la session utilisateur.
 */
async function authenticate(
  endpoint: "login" | "register",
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
      `${process.env.API_URL}/auth/${endpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
        cache: "no-store",
      }
    );

    const result: AuthResponse = await response.json();

    if (!response.ok || !result.success) {
      return (
        result.data?.errors?.map((error) => error.message).join(" ") ||
        result.message ||
        "Une erreur est survenue."
      );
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

/** Connexion d'un utilisateur existant. */
export async function login(
  _previousState: string,
  formData: FormData
): Promise<string> {
  return authenticate("login", formData);
}

/** Inscription d'un nouvel utilisateur. */
export async function register(
  _previousState: string,
  formData: FormData
): Promise<string> {
  return authenticate("register", formData);
}

/** Suppression de la session utilisateur. */
export async function logout() {
  const cookieStore = await cookies();

  cookieStore.delete("abricot_session");

  redirect("/login");
}