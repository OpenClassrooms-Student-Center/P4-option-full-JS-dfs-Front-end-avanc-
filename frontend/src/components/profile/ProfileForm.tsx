"use client";

import { useActionState, useState } from "react";
import { updateProfile } from "@/actions/profile";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import type { User } from "@/types/api";

export default function ProfileForm({ user }: { user: User }) {
  const [name, setName] = useState(user.name ?? "");
  const [email, setEmail] = useState(user.email);

  const [state, formAction, isPending] = useActionState(
    async (
      previousState: Awaited<ReturnType<typeof updateProfile>>,
      formData: FormData
    ) => {
      const result = await updateProfile(previousState, formData);

      if (result.success && result.user) {
        setName(result.user.name ?? "");
        setEmail(result.user.email);
      }

      return result;
    },
    { success: false, message: "" }
  );

  return (
    <section className="rounded-lg border border-outline bg-surface p-6">
      <h2 className="mb-6 text-lg font-semibold">
        Informations personnelles
      </h2>

      <form action={formAction} className="space-y-5">
        <Input
          id="profile-name"
          name="name"
          label="Nom complet"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          minLength={2}
          maxLength={100}
          required={Boolean(user.name)}
        />

        <Input
          id="profile-email"
          name="email"
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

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

        <Button type="submit" disabled={isPending}>
          {isPending
            ? "Enregistrement..."
            : "Enregistrer les modifications"}
        </Button>
      </form>
    </section>
  );
}