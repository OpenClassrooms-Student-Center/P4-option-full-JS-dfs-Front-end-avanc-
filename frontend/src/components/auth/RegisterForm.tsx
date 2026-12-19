"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { register } from "@/actions/auth";

export default function RegisterForm() {
  const [message, formAction, isPending] =
    useActionState(register, "");

  return (
    <form
      action={formAction}
      className="flex w-full max-w-70.5 flex-col gap-7"
    >
      <h1 className="text-center text-[40px] font-semibold text-abricot">
        Inscription
      </h1>

      <Input
        label="Email"
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />

      <Input
        label="Mot de passe"
        id="password"
        name="password"
        type="password"
        autoComplete="new-password"
        aria-describedby="password-rules"
        minLength={8}
        required
      />

      <p id="password-rules" className="text-sm">
        8 caractères minimum, dont une majuscule, une minuscule,
        un chiffre et un caractère spécial (@$!%*?&).
      </p>

      {message && (
        <p role="alert" className="text-sm text-red-700">
          {message}
        </p>
      )}

      <div className="mx-auto w-full max-w-62">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Inscription en cours..." : "S'inscrire"}
        </Button>
      </div>
    </form>
  );
}