import Link from "next/link";
import { apiGet, getCurrentUser } from "@/lib/api";
import type { Project } from "@/types/api";
import ProjectForm from "@/components/projects/ProjectForm";

type ProjectsPageProps = {
    searchParams: Promise<{
        modal?: string | string[];
    }>;
};

export default async function ProjectsPage({
    searchParams,
}: ProjectsPageProps) {
    const { modal } = await searchParams;

    const [user, { projects }] = await Promise.all([
        getCurrentUser(),
        apiGet<{ projects: Project[] }>("/projects"),
    ]);

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Mes projets</h1>
                    <p className="mt-2 text-sm text-muted">
                        Retrouvez tous vos projets.
                    </p>
                </div>

                <Link
                    href="/projects?modal=create"
                    className="rounded-md bg-ink px-5 py-3 text-sm text-white
            hover:bg-neutral-700"
                >
                    + Créer un projet
                </Link>
            </div>

            {projects.length === 0 ? (
                <p>Vous n’avez aucun projet pour le moment.</p>
            ) : (
                <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {projects.map((project) => (
                        <li
                            key={project.id}
                            className="flex flex-col gap-4 rounded-lg border
                border-outline bg-surface p-5"
                        >
                            <h2 className="text-lg font-semibold">
                                {project.name}
                            </h2>

                            <p className="flex-1 whitespace-pre-line text-sm text-muted">
                                {project.description || "Aucune description"}
                            </p>

                            <p className="text-sm">
                                {project._count.tasks} tâche(s)
                            </p>

                            <p className="text-sm">
                                {project.members.length} membre(s) hors propriétaire
                            </p>

                            <div className="flex items-center justify-between gap-2">
                                <span
                                    className="rounded-full bg-abricot-light
                    px-3 py-1 text-xs text-abricot-link"
                                >
                                    {project.userRole === "ADMIN"
                                        ? "Administrateur"
                                        : "Contributeur"}
                                </span>

                                <Link
                                    href={`/projects/${project.id}`}
                                    className="text-sm text-abricot-link underline"
                                    aria-label={`Voir le projet ${project.name}`}
                                >
                                    Voir le projet
                                </Link>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {modal === "create" && (
                <ProjectForm currentUserId={user.id} />
            )}
        </div>
    );
}