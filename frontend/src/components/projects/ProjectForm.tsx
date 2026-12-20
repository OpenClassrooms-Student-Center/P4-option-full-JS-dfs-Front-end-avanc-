"use client";

import { useActionState, useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { saveProject, deleteProject } from "@/actions/projects";
import type { Project } from "@/types/api";
import UserPicker from "@/components/ui/UserPicker";

export default function ProjectForm({
    project,
    currentUserId,
}: {
    project?: Project;
    currentUserId?: string;
}) {
    const [name, setName] = useState(project?.name ?? "");
    const [description, setDescription] = useState(
        project?.description ?? ""
    );

    const [message, formAction, isPending] = useActionState(
        saveProject.bind(null, project?.id ?? null),
        ""
    );

    return (
        <Modal
            title={project ? "Modifier le projet" : "Créer un projet"}
            closeHref={project ? `/projects/${project.id}` : "/projects"}
        >
            <form action={formAction} className="space-y-5">
                <Input
                    id="project-name"
                    name="name"
                    label="Nom du projet"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    minLength={2}
                    maxLength={100}
                    required
                />

                <div className="space-y-1">
                    <label htmlFor="project-description" className="text-sm">
                        Description
                    </label>

                    <textarea
                        id="project-description"
                        name="description"
                        rows={5}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        maxLength={500}
                        className="w-full rounded-sm border border-field-border
              bg-surface p-3 focus-visible:outline-2
              focus-visible:outline-abricot-link"
                    />
                </div>

                {!project && (
                    <div className="space-y-2">
                        <h3 className="font-semibold">Contributeurs</h3>

                        <UserPicker
                            name="contributors"
                            multiple
                            excludedIds={currentUserId ? [currentUserId] : []}
                        />
                    </div>
                )}

                {message && (
                    <p role="alert" className="text-sm text-red-700">
                        {message}
                    </p>
                )}

                <Button type="submit" disabled={isPending}>
                    {isPending
                        ? "Enregistrement..."
                        : project
                            ? "Enregistrer les modifications"
                            : "Créer le projet"}
                </Button>
            </form>
        </Modal>
    );
}

export function DeleteProjectForm({
    project,
}: {
    project: Project;
}) {
    const [message, formAction, isPending] = useActionState(
        deleteProject.bind(null, project.id),
        ""
    );

    return (
        <Modal
            title="Supprimer le projet"
            closeHref={`/projects/${project.id}`}
        >
            <form action={formAction} className="space-y-5">
                <p>
                    Voulez-vous vraiment supprimer le projet
                    {" "}<strong>{project.name}</strong> ?
                </p>

                <p className="text-sm text-red-700">
                    Cette action est irréversible. Les tâches et commentaires
                    associés seront également supprimés.
                </p>

                {message && (
                    <p role="alert" className="text-sm text-red-700">
                        {message}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isPending}
                    className="w-full cursor-pointer rounded-md bg-red-700
            px-5 py-3 text-white hover:bg-red-800
            disabled:opacity-50"
                >
                    {isPending ? "Suppression..." : "Confirmer la suppression"}
                </button>
            </form>
        </Modal>
    );
}