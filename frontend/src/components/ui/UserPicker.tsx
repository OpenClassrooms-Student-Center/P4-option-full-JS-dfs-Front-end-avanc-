"use client";

import { useEffect, useId, useState } from "react";
import { searchUsers } from "@/actions/contributors";
import type { User } from "@/types/api";
import Input from "./Input";

type UserPickerProps = {
  name: string;
  multiple?: boolean;
  excludedIds?: string[];
};

export default function UserPicker({
  name,
  multiple = false,
  excludedIds = [],
}: UserPickerProps) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<User[]>([]);
  const [result, setResult] = useState<{
    query: string;
    users: User[];
    message: string;
  } | null>(null);

  const term = query.trim();

  useEffect(() => {
    if (term.length < 2) return;

    let active = true;

    const timer = setTimeout(async () => {
      try {
        const users = await searchUsers(term);

        if (active) {
          setResult({
            query: term,
            users,
            message: "",
          });
        }
      } catch {
        if (active) {
          setResult({
            query: term,
            users: [],
            message: "La recherche a échoué.",
          });
        }
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [term]);

  const results =
    result?.query === term
      ? result.users.filter(
          (user) =>
            !excludedIds.includes(user.id) &&
            !selected.some((item) => item.id === user.id)
        )
      : [];

  function selectUser(user: User) {
    setSelected((previous) =>
      multiple ? [...previous, user] : [user]
    );

    setQuery("");
  }

  return (
    <div className="space-y-3">
      <Input
        id={id}
        label="Rechercher un utilisateur"
        type="search"
        placeholder="Nom ou email"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
          }
        }}
        autoComplete="off"
      />

      {term.length >= 2 && (
        <div className="rounded-md border border-outline bg-surface p-2">
          {result?.query !== term ? (
            <p role="status" className="p-2 text-sm text-muted">
              Recherche en cours...
            </p>
          ) : result.message ? (
            <p role="alert" className="p-2 text-sm text-red-700">
              {result.message}
            </p>
          ) : results.length === 0 ? (
            <p role="status" className="p-2 text-sm text-muted">
              Aucun utilisateur disponible.
            </p>
          ) : (
            <ul aria-label="Résultats de recherche">
              {results.map((user) => (
                <li key={user.id}>
                  <button
                    type="button"
                    onClick={() => selectUser(user)}
                    className="w-full cursor-pointer rounded p-2
                      text-left text-sm hover:bg-abricot-light"
                  >
                    <span className="block font-medium">
                      {user.name || user.email}
                    </span>
                    <span className="text-muted">
                      {user.email}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <ul className="space-y-2">
        {selected.map((user) => (
          <li
            key={user.id}
            className="flex items-center justify-between gap-2
              rounded-md bg-abricot-light p-2 text-sm"
          >
            <span className="min-w-0 break-all">
              {user.name || user.email}
            </span>

            <input
              type="hidden"
              name={name}
              value={user.email}
            />

            <button
              type="button"
              aria-label={`Retirer ${user.name || user.email} de la sélection`}
              onClick={() =>
                setSelected((previous) =>
                  previous.filter((item) => item.id !== user.id)
                )
              }
              className="cursor-pointer rounded p-1 text-lg"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}