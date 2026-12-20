"use client";

import { useActionState } from "react";
import { addContributor, removeContributor } from "@/actions/contributors";
import type { Project, ProjectMember } from "@/types/api";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import UserPicker from "@/components/ui/UserPicker";

function RemoveMemberForm({
  projectId,
  member,
}: {
  projectId: string;
  member: ProjectMember;
}) {
  const [message, formAction, isPending] = useActionState(
    removeContributor.bind(null, projectId, member.userId),
    ""
  );

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (
          !window.confirm(
            "Retirer ce membre et ses assignations aux tâches du projet ?"
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        disabled={isPending}
        aria-label={`Retirer ${member.user.name || member.user.email}`}
        className="cursor-pointer text-sm text-red-700 underline
          disabled:opacity-50"
      >
        {isPending ? "Suppression..." : "Retirer"}
      </button>

      {message && (
        <p role="alert" className="text-sm text-red-700">
          {message}
        </p>
      )}
    </form>
  );
}

export default function ContributorManager({
  project,
  isOwner,
}: {
  project: Project;
  isOwner: boolean;
}) {
  const [message, formAction, isPending] = useActionState(
    addContributor.bind(null, project.id),
    ""
  );

  const excludedIds = [
    project.ownerId,
    ...project.members.map((member) => member.userId),
  ];

  return (
    <Modal
      title="Gérer les contributeurs"
      closeHref={`/projects/${project.id}`}
    >
      <div className="space-y-6">
        <ul className="divide-y divide-outline">
          {project.members.map((member) => (
            <li
              key={member.id}
              className="flex flex-wrap items-center
                justify-between gap-3 py-3"
            >
              <div>
                <p className="font-medium">
                  {member.user.name || member.user.email}
                </p>

                <p className="text-sm text-muted">
                  {member.role === "ADMIN"
                    ? "Administrateur"
                    : "Contributeur"}
                </p>
              </div>

              {(isOwner || member.role === "CONTRIBUTOR") && (
                <RemoveMemberForm
                  projectId={project.id}
                  member={member}
                />
              )}
            </li>
          ))}
        </ul>

        <form action={formAction} className="space-y-4">
          <h3 className="font-semibold">
            Ajouter un membre
          </h3>

          <UserPicker
            name="email"
            excludedIds={excludedIds}
          />

          {isOwner && (
            <div className="space-y-1">
              <label htmlFor="contributor-role" className="text-sm">
                Rôle
              </label>

              <select
                id="contributor-role"
                name="role"
                defaultValue="CONTRIBUTOR"
                className="w-full rounded-md border
                  border-field-border bg-surface p-3"
              >
                <option value="CONTRIBUTOR">Contributeur</option>
                <option value="ADMIN">Administrateur</option>
              </select>
            </div>
          )}

          {message && (
            <p role="alert" className="text-sm text-red-700">
              {message}
            </p>
          )}

          <Button type="submit" disabled={isPending}>
            {isPending ? "Ajout en cours..." : "Ajouter le membre"}
          </Button>
        </form>
      </div>
    </Modal>
  );
}