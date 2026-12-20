import Link from "next/link";
import { notFound } from "next/navigation";
import { apiGet, ApiError, getCurrentUser } from "@/lib/api";
import type { Project, Task } from "@/types/api";
import ProjectForm, {
    DeleteProjectForm,
} from "@/components/projects/ProjectForm";
import ContributorManager from "@/components/projects/ContributorManager";
import ProjectTasks from "@/components/tasks/ProjectTasks";
import TaskForm from "@/components/tasks/TaskForm";

type ProjectPageProps = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{
        modal?: string | string[];
        taskId?: string | string[];
    }>;
};

export default async function ProjectPage({
    params,
    searchParams,
}: ProjectPageProps) {
    const { id } = await params;
    const { modal, taskId } = await searchParams;

    const path = `/projects/${encodeURIComponent(id)}`;

    const data = await Promise.all([
        getCurrentUser(),
        apiGet<{ project: Project }>(path),
        apiGet<{ tasks: Task[] }>(`${path}/tasks`),
    ]).catch((error: unknown) => {
        if (error instanceof ApiError) {
            if (error.status === 404) {
                notFound();
            }

            if (error.status === 403) {
                return null;
            }
        }

        throw error;
    });

    if (!data) {
        return (
            <div className="space-y-4">
                <h1 className="text-2xl font-bold">Accès refusé</h1>

                <p>Vous n’avez pas accès à ce projet.</p>

                <Link
                    href="/projects"
                    className="text-abricot-link underline"
                >
                    Retour aux projets
                </Link>
            </div>
        );
    }

    const [user, { project }, { tasks }] = data;

    const isOwner = user.id === project.ownerId;
    const canEdit = project.userRole === "ADMIN";

    const selectedTask =
        typeof taskId === "string"
            ? tasks.find((task) => task.id === taskId)
            : undefined;

    if (typeof taskId === "string" && !selectedTask) {
        notFound();
    }

    return (
        <div className="space-y-8">
            <Link
                href="/projects"
                className="text-sm text-abricot-link underline"
            >
                ← Retour aux projets
            </Link>

            <div className="flex flex-wrap items-start justify-between gap-5">
                <div className="space-y-2">
                    <h1 className="text-2xl font-bold">
                        {project.name}
                    </h1>

                    <p className="whitespace-pre-line text-sm text-muted">
                        {project.description}
                    </p>

                    <p className="text-sm">
                        Propriétaire : {project.owner.name || project.owner.email}
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    {canEdit && (
                        <Link
                            href={`${path}?modal=edit`}
                            className="rounded-md bg-ink px-4 py-2 text-sm text-white"
                        >
                            Modifier le projet
                        </Link>
                    )}

                    {isOwner && (
                        <Link
                            href={`${path}?modal=delete`}
                            className="rounded-md border border-red-700
                px-4 py-2 text-sm text-red-700"
                        >
                            Supprimer
                        </Link>
                    )}
                </div>
            </div>

            <section className="rounded-lg border border-outline bg-surface p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-semibold">
                        Membres du projet
                    </h2>

                    {canEdit && (
                        <Link
                            href={`${path}?modal=members`}
                            className="rounded-md bg-ink px-4 py-2 text-sm text-white"
                        >
                            Gérer les contributeurs
                        </Link>
                    )}
                </div>

                <ul className="space-y-2 text-sm">
                    <li>
                        {project.owner.name || project.owner.email}
                        {" "}— Propriétaire
                    </li>

                    {project.members.map((member) => (
                        <li key={member.id}>
                            {member.user.name || member.user.email}
                            {" "}— {member.role === "ADMIN"
                                ? "Administrateur"
                                : "Contributeur"}
                        </li>
                    ))}
                </ul>
            </section>

            <ProjectTasks
                key={project.id}
                projectId={project.id}
                tasks={tasks}
            />

            {modal === "edit" && canEdit && (
                <ProjectForm project={project} />
            )}

            {modal === "delete" && isOwner && (
                <DeleteProjectForm project={project} />
            )}

            {modal === "members" && canEdit && (
                <ContributorManager
                    project={project}
                    isOwner={isOwner}
                />
            )}

            {modal === "create-task" && (
                <TaskForm
                    project={project}
                    currentUserId={user.id}
                />
            )}

            {!modal && selectedTask && (
                <TaskForm
                    key={selectedTask.id}
                    project={project}
                    task={selectedTask}
                    currentUserId={user.id}
                />
            )}
        </div>
    );
}