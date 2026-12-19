"use client";

import { useActionState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { login } from "@/actions/auth";

export default function LoginForm() {
  const [message, formAction, isPending] =
    useActionState(login, "");

  return (
    <form
      action={formAction}
      className="flex w-full max-w-70.5 flex-col gap-7"
    >
      <h1 className="text-center text-[40px] font-semibold text-abricot">
        Connexion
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
        autoComplete="current-password"
        required
      />

      {message && (
        <p role="alert" className="text-sm text-red-700">
          {message}
        </p>
      )}

      <div className="mx-auto w-full max-w-62">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Connexion en cours..." : "Se connecter"}
        </Button>
      </div>

      <Link
        href="/forgot-password"
        className="text-center text-sm text-abricot-link underline"
      >
        Mot de passe oublié ?
      </Link>
    </form>
  );
}