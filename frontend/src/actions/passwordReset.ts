"use server";

import { cookies } from "next/headers";

type ResetState = {
  success: boolean;
  message: string;
};

/** Envoie une requête de récupération à Express. */
async function sendResetRequest(
  endpoint: "forgot-password" | "reset-password",
  body: object
): Promise<ResetState> {
  try {
    const response = await fetch(
      `${process.env.API_URL}/auth/${endpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        cache: "no-store",
      }
    );

    const result = await response.json();

    return {
      success: response.ok && result.success === true,
      message: result.message || "Une erreur est survenue.",
    };
  } catch {
    return {
      success: false,
      message: "Le serveur est actuellement indisponible.",
    };
  }
}

/** Demande un lien de réinitialisation. */
export async function requestPasswordReset(
  _previousState: ResetState,
  formData: FormData
): Promise<ResetState> {
  const email = formData.get("email");

  if (typeof email !== "string" || !email.trim()) {
    return {
      success: false,
      message: "Veuillez renseigner votre adresse e-mail.",
    };
  }

  return sendResetRequest("forgot-password", {
    email: email.trim(),
  });
}

/** Transmet le nouveau mot de passe à Express. */
export async function resetPassword(
  _previousState: ResetState,
  formData: FormData
): Promise<ResetState> {
  const token = formData.get("token");
  const newPassword = formData.get("newPassword");
  const confirmPassword = formData.get("confirmPassword");

  if (
    typeof token !== "string" ||
    typeof newPassword !== "string" ||
    typeof confirmPassword !== "string" ||
    !newPassword
  ) {
    return {
      success: false,
      message: "Veuillez remplir tous les champs.",
    };
  }

  if (newPassword !== confirmPassword) {
    return {
      success: false,
      message: "Les mots de passe ne correspondent pas.",
    };
  }

  const result = await sendResetRequest("reset-password", {
    token,
    newPassword,
  });

  if (result.success) {
    const cookieStore = await cookies();
    cookieStore.delete("abricot_session");
  }

  return result;
}