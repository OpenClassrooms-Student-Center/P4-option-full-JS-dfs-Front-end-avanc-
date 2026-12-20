"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  apiRequest,
  ApiError,
  getCurrentUser,
} from "@/lib/api";
import type { User } from "@/types/api";

type ProfileState = {
  success: boolean;
  message: string;
  user?: User;
};

/** Modifie les informations personnelles de l'utilisateur connecté. */
export async function updateProfile(
  _previousState: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  const name = formData.get("name");
  const email = formData.get("email");

  if (typeof name !== "string" || typeof email !== "string") {
    return {
      success: false,
      message: "Données invalides.",
    };
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (
    normalizedName &&
    (normalizedName.length < 2 || normalizedName.length > 100)
  ) {
    return {
      success: false,
      message: "Le nom doit contenir entre 2 et 100 caractères.",
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return {
      success: false,
      message: "Adresse e-mail invalide.",
    };
  }

  try {
    const currentUser = await getCurrentUser();

    if (currentUser.name && !normalizedName) {
      return {
        success: false,
        message: "Le nom ne peut pas être vide.",
      };
    }

    const result = await apiRequest<{ user: User }>("/auth/profile", {
      method: "PUT",
      body: {
        email: normalizedEmail,
        ...(normalizedName ? { name: normalizedName } : {}),
      },
    });

    // Actualise notamment le nom affiché dans le header.
    revalidatePath("/", "layout");

    return {
      success: true,
      message: result.message,
      user: result.data?.user,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        success: false,
        message: error.message,
      };
    }

    throw error;
  }
}

/** Modifie le mot de passe puis ferme la session devenue invalide. */
export async function updatePassword(
  _previousState: string,
  formData: FormData
): Promise<string> {
  const currentPassword = formData.get("currentPassword");
  const newPassword = formData.get("newPassword");
  const confirmPassword = formData.get("confirmPassword");

  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    typeof confirmPassword !== "string" ||
    !currentPassword ||
    !newPassword ||
    !confirmPassword
  ) {
    return "Veuillez remplir tous les champs.";
  }

  if (newPassword !== confirmPassword) {
    return "Les mots de passe ne correspondent pas.";
  }

  if (currentPassword === newPassword) {
    return "Le nouveau mot de passe doit être différent de l’actuel.";
  }

  const passwordPattern =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  if (!passwordPattern.test(newPassword)) {
    return "Le nouveau mot de passe ne respecte pas les critères demandés.";
  }

  try {
    await apiRequest("/auth/password", {
      method: "PUT",
      body: {
        currentPassword,
        newPassword,
      },
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return error.message;
    }

    throw error;
  }

  const cookieStore = await cookies();

  cookieStore.delete("abricot_session");

  redirect("/login");
}