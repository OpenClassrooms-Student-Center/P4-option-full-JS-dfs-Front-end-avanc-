"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  requestPasswordReset,
  resetPassword,
} from "@/actions/passwordReset";

type PasswordResetFormProps = {
  mode: "request" | "reset";
  token?: string;
};

export default function PasswordResetForm({
  mode,
  token,
}: PasswordResetFormProps) {
  const isReset = mode === "reset";

  const [state, formAction, isPending] = useActionState(
    isReset ? resetPassword : requestPasswordReset,
    { success: false, message: "" }
  );

  return (
    <form
      action={formAction}
      className="flex w-full max-w-80 flex-col gap-7"
    >
      <h1 className="text-center text-3xl font-semibold text-abricot">
        {isReset
          ? "Nouveau mot de passe"
          : "Mot de passe oublié"}
      </h1>

      {!state.success && (
        <>
          {isReset ? (
            <>
              <input type="hidden" name="token" value={token} />

              <Input
                label="Nouveau mot de passe"
                id="newPassword"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                aria-describedby="password-rules"
                required
              />

              <p id="password-rules" className="text-sm">
                8 caractères minimum, dont une majuscule,
                une minuscule, un chiffre et un caractère spécial
                (@$!%*?&).
              </p>

              <Input
                label="Confirmer le mot de passe"
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
              />
            </>
          ) : (
            <Input
              label="Email"
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          )}
        </>
      )}

      {state.message && (
        <p
          role={state.success ? "status" : "alert"}
          className={`text-sm ${
            state.success ? "text-green-700" : "text-red-700"
          }`}
        >
          {state.message}
        </p>
      )}

      {!state.success && (
        <Button type="submit" disabled={isPending}>
          {isPending
            ? "Traitement en cours..."
            : isReset
              ? "Modifier mon mot de passe"
              : "Envoyer le lien"}
        </Button>
      )}
    </form>
  );
}