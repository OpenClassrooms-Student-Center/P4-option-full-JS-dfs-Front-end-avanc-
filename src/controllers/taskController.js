import prisma from "../lib/prisma.js";
import { taskInclude } from "../utils/selects.js";
import { sortTasksByUrgency } from "../utils/sorting.js";
import {
  validateCreateTaskData,
  validateUpdateTaskData,
} from "../utils/validation.js";

import {
  sendSuccess,
  sendError,
  sendValidationError,
} from "../utils/response.js";

/**
 * Vérifie que tous les utilisateurs assignés
 * sont propriétaires ou membres du projet.
 */
const areValidAssignees = async (db, projectId, assigneeIds) => {
  if (assigneeIds.length === 0) return true;

  const count = await db.user.count({
    where: {
      id: { in: assigneeIds },
      OR: [
        {
          ownedProjects: {
            some: { id: projectId },
          },
        },
        {
          projectMemberships: {
            some: { projectId },
          },
        },
      ],
    },
  });

  return count === assigneeIds.length;
};

/**
 * Sélectionne et normalise les champs modifiables
 * d'une tâche.
 */
const buildTaskData = ({
  title,
  description,
  status,
  priority,
  dueDate,
}) => {
  const data = {};

  if (title !== undefined) data.title = title.trim();

  if (description !== undefined) {
    data.description = description?.trim() || null;
  }

  if (status !== undefined) data.status = status;
  if (priority !== undefined) data.priority = priority;

  if (dueDate !== undefined) {
    data.dueDate = dueDate === null ? null : new Date(dueDate);
  }

  return data;
};

/** GET /projects/:id/tasks */
export const getTasks = async (req, res) => {
  const tasks = await prisma.task.findMany({
    where: { projectId: req.params.id },
    include: taskInclude,
  });
  sendSuccess(
    res,
    "Tâches récupérées avec succès",
    { tasks : sortTasksByUrgency(tasks) }
  );
};

/** GET /projects/:id/tasks/:taskId */
export const getTask = async (req, res) => {
  const task = await prisma.task.findUnique({
    where: {
      id: req.params.taskId,
      projectId: req.params.id,
    },
    include: taskInclude,
  });

  if (!task) {
    sendError(res, "Tâche non trouvée", "TASK_NOT_FOUND", 404);
    return;
  }

  sendSuccess(res, "Tâche récupérée avec succès", { task });
};

/** POST /projects/:id/tasks */
export const createTask = async (req, res) => {
  const body = req.body ?? {};
  const errors = validateCreateTaskData(body);

  if (errors.length > 0) {
    return sendValidationError(res, "Données invalides", errors);
  }

  const projectId = req.params.id;
  const assigneeIds = [...new Set(body.assigneeIds ?? [])];

  const task = await prisma.$transaction(async (tx) => {
    const valid = await areValidAssignees(
      tx,
      projectId,
      assigneeIds
    );

    if (!valid) return null;

    return tx.task.create({
      data: {
        ...buildTaskData(body),
        projectId,
        creatorId: req.user.id,
        assignees: {
          create: assigneeIds.map((userId) => ({
            userId,
          })),
        },
      },
      include: taskInclude,
    });
  });

  if (!task) {
    return sendError(
      res,
      "Certains utilisateurs ne sont pas membres du projet",
      "INVALID_ASSIGNEES",
      400
    );
  }

  sendSuccess(res, "Tâche créée avec succès", { task }, 201);
};

/** PUT /projects/:id/tasks/:taskId */
export const updateTask = async (req, res) => {
  const body = req.body ?? {};
  const errors = validateUpdateTaskData(body);

  if (errors.length > 0) {
    return sendValidationError(res, "Données invalides", errors);
  }

  const { id: projectId, taskId } = req.params;

  const result = await prisma.$transaction(async (tx) => {
    const existingTask = await tx.task.findUnique({
      where: {
        id: taskId,
        projectId,
      },
      select: { id: true },
    });

    if (!existingTask) {
      return { error: "TASK_NOT_FOUND" };
    }

    const data = buildTaskData(body);

    if (body.assigneeIds !== undefined) {
      const assigneeIds = [...new Set(body.assigneeIds)];

      const valid = await areValidAssignees(
        tx,
        projectId,
        assigneeIds
      );

      if (!valid) {
        return { error: "INVALID_ASSIGNEES" };
      }

      await tx.taskAssignee.deleteMany({
        where: { taskId },
      });

      data.assignees = {
        create: assigneeIds.map((userId) => ({
          userId,
        })),
      };
    }

    const task = await tx.task.update({
      where: {
        id: taskId,
        projectId,
      },
      data,
      include: taskInclude,
    });

    return { task };
  });

  if (result.error === "TASK_NOT_FOUND") {
    return sendError(
      res,
      "Tâche non trouvée",
      "TASK_NOT_FOUND",
      404
    );
  }

  if (result.error === "INVALID_ASSIGNEES") {
    return sendError(
      res,
      "Certains utilisateurs ne sont pas membres du projet",
      "INVALID_ASSIGNEES",
      400
    );
  }

  sendSuccess(
    res,
    "Tâche modifiée avec succès",
    { task: result.task }
  );
};

/** DELETE /projects/:id/tasks/:taskId */
export const deleteTask = async (req, res) => {
  const { id: projectId, taskId } = req.params;

  const result = await prisma.task.deleteMany({
    where: {
      id: taskId,
      projectId,
    },
  });

  if (result.count === 0) {
    return sendError(
      res,
      "Tâche non trouvée",
      "TASK_NOT_FOUND",
      404
    );
  }

  sendSuccess(res, "Tâche supprimée avec succès");
};
