import prisma from "../lib/prisma.js";
import { commentInclude } from "../utils/selects.js";
import { sendError } from "../utils/response.js";

/**
 * Vérifie que la tâche appartient au projet demandé.
 */
export const requireTaskAccess = async (req, res, next) => {
  const task = await prisma.task.findUnique({
    where: {
      id: req.params.taskId,
      projectId: req.params.id,
    },
    select: { id: true },
  });

  if (!task) {
    return sendError(
      res,
      "Tâche non trouvée",
      "TASK_NOT_FOUND",
      404
    );
  }

  req.task = task;
  next();
};

/**
 * Vérifie que le commentaire appartient à la tâche.
 */
export const requireCommentAccess = async (req, res, next) => {
  const comment = await prisma.comment.findUnique({
    where: {
      id: req.params.commentId,
      taskId: req.task.id,
    },
    include: commentInclude,
  });

  if (!comment) {
    return sendError(
      res,
      "Commentaire non trouvé",
      "COMMENT_NOT_FOUND",
      404
    );
  }

  req.comment = comment;
  next();
};