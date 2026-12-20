"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/actions/auth";
import type { User } from "@/types/api";

type AppHeaderProps = {
  user: User;
};

const navigation = [
  { href: "/dashboard", label: "Tableau de bord" },
  { href: "/projects", label: "Projets" },
];

export default function AppHeader({ user }: AppHeaderProps) {
  const pathname = usePathname();
  const initial = (user.name || user.email).charAt(0).toUpperCase();

  return (
    <header className="border-b border-outline bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">

        <Link href="/dashboard">
          <Image
            src="/images/logo.svg"
            alt="Abricot.co — Accueil"
            width={190}
            height={25}
            className="h-auto"
          />
        </Link>

        <nav
          aria-label="Navigation principale"
          className="flex flex-wrap gap-3"
        >
          {navigation.map(({ href, label }) => {
            const isActive =
              pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-md px-4 py-3 text-sm font-medium ${
                  isActive
                    ? "bg-ink text-white"
                    : "text-abricot-link hover:bg-abricot-light"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <details className="relative">
          <summary
            aria-label="Menu utilisateur"
            className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full bg-abricot-light font-semibold text-abricot-link"
          >
            {initial}
          </summary>

          <div className="absolute right-0 z-20 mt-3 w-56 rounded-md border border-outline bg-surface p-4 shadow-lg">
            <p className="mb-3 wrap-break-word font-semibold">
              {user.name || user.email}
            </p>

            <Link
              href="/profile"
              className="block rounded-md p-2 hover:bg-canvas"
            >
              Mon compte
            </Link>

            <form action={logout}>
              <button
                type="submit"
                className="w-full cursor-pointer rounded-md p-2 text-left hover:bg-canvas"
              >
                Se déconnecter
              </button>
            </form>
          </div>
        </details>

      </div>
    </header>
  );
}