import prisma from "../lib/prisma.js";
import { publicUserSelect, taskInclude } from "../utils/selects.js";
import {
  sortTasksByUrgency,
  compareTasksByUrgency,
} from "../utils/sorting.js";
import { sendSuccess } from "../utils/response.js";
import { accessibleProjectWhere } from "../utils/permissions.js";

const assignedTo = (userId, includeCancelled = false) => ({
  assignees: {
    some: { userId },
  },
  project: {
    is: accessibleProjectWhere(userId),
  },
  ...(includeCancelled ? {} : {
    status: { not: "CANCELLED" },
  }),
});

/** GET /dashboard/assigned-tasks : tâches assignées, les plus urgentes d'abord */
export const getAssignedTasks = async (req, res) => {
  const tasks = await prisma.task.findMany({
where: assignedTo(
  req.user.id,
  req.query.includeCancelled === "true"
),
    include: taskInclude,
  });

  sendSuccess(res, "Tâches assignées récupérées", { tasks: sortTasksByUrgency(tasks) });
};

/** GET /dashboard/projects-with-tasks */
export const getProjectsWithTasks = async (req, res) => {
const where = assignedTo(
  req.user.id,
  req.query.includeCancelled === "true"
);

  const projects = await prisma.project.findMany({
    where: {
      ...accessibleProjectWhere(req.user.id),
      tasks: { some: where },
    },
    include: {
      owner: { select: publicUserSelect },
      tasks: {
        where,
        include: taskInclude,
      },
    },
  });

  const sortedProjects = projects
    .map((project) => ({
      ...project,
      tasks: sortTasksByUrgency(project.tasks),
    }))
    .filter((project) => project.tasks.length > 0)
    .sort((a, b) =>
      compareTasksByUrgency(a.tasks[0], b.tasks[0]) ||
      a.name.localeCompare(b.name, "fr")
    );

  sendSuccess(res, "Projets avec tâches récupérés", {
    projects: sortedProjects,
  });
};

/** GET /dashboard/stats */
export const getDashboardStats = async (req, res) => {
  const where = assignedTo(req.user.id);

  const [total, urgent, overdue, byStatus, projects] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.count({ where: { ...where, priority: { in: ["URGENT", "HIGH"] } } }),
    prisma.task.count({
      where: { ...where, dueDate: { lt: new Date() }, status: { notIn: ["DONE", "CANCELLED"] } },
    }),
    prisma.task.groupBy({ by: ["status"], where, _count: { status: true } }),
    prisma.project.count({ where: { tasks: { some: where } } }),
  ]);

  sendSuccess(res, "Statistiques du tableau de bord récupérées", {
    stats: {
      tasks: {
        total,
        urgent,
        overdue,
        byStatus: Object.fromEntries(byStatus.map((item) => [item.status, item._count.status])),
      },
      projects: { total: projects },
    },
  });
};
