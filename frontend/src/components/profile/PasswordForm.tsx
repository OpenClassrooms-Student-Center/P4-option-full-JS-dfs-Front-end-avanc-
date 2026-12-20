"use client";

import { useActionState } from "react";
import { updatePassword } from "@/actions/profile";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function PasswordForm() {
  const [message, formAction, isPending] = useActionState(
    updatePassword,
    ""
  );

  return (
    <section className="rounded-lg border border-outline bg-surface p-6">
      <h2 className="mb-6 text-lg font-semibold">
        Modifier mon mot de passe
      </h2>

      <form action={formAction} className="space-y-5">
        <Input
          id="current-password"
          name="currentPassword"
          label="Mot de passe actuel"
          type="password"
          autoComplete="current-password"
          required
        />

        <Input
          id="new-password"
          name="newPassword"
          label="Nouveau mot de passe"
          type="password"
          autoComplete="new-password"
          aria-describedby="password-requirements"
          minLength={8}
          required
        />

        <p id="password-requirements" className="text-sm text-muted">
          8 caractères minimum, dont une majuscule, une minuscule,
          un chiffre et un caractère spécial (@$!%*?&amp;).
        </p>

        <Input
          id="confirm-password"
          name="confirmPassword"
          label="Confirmer le nouveau mot de passe"
          type="password"
          autoComplete="new-password"
          required
        />

        {message && (
          <p role="alert" className="text-sm text-red-700">
            {message}
          </p>
        )}

        <p className="text-sm text-muted">
          Vous devrez vous reconnecter après la modification de votre
          mot de passe.
        </p>

        <Button type="submit" disabled={isPending}>
          {isPending
            ? "Modification..."
            : "Modifier mon mot de passe"}
        </Button>
      </form>
    </section>
  );
}