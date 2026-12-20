import prisma from "../lib/prisma.js";
import { commentInclude } from "../utils/selects.js";
import { validateCommentData } from "../utils/validation.js";
import { isProjectAdmin } from "../utils/permissions.js";
import {
  sendSuccess,
  sendError,
  sendValidationError,
} from "../utils/response.js";

/** GET /projects/:id/tasks/:taskId/comments */
export const getComments = async (req, res) => {
  const comments = await prisma.comment.findMany({
    where: { taskId: req.task.id },
    include: commentInclude,
    orderBy: { createdAt: "asc" },
  });

  sendSuccess(res, "Commentaires récupérés avec succès", {
    comments,
  });
};

/** GET /projects/:id/tasks/:taskId/comments/:commentId */
export const getComment = async (req, res) => {
  sendSuccess(res, "Commentaire récupéré avec succès", {
    comment: req.comment,
  });
};

/** POST /projects/:id/tasks/:taskId/comments */
export const createComment = async (req, res) => {
  const body = req.body ?? {};
  const errors = validateCommentData(body);

  if (errors.length > 0) {
    return sendValidationError(res, "Données invalides", errors);
  }

  const comment = await prisma.comment.create({
    data: {
      content: body.content.trim(),
      taskId: req.task.id,
      authorId: req.user.id,
    },
    include: commentInclude,
  });

  sendSuccess(res, "Commentaire créé avec succès", {
    comment,
  }, 201);
};

/** PUT /projects/:id/tasks/:taskId/comments/:commentId */
export const updateComment = async (req, res) => {
  if (req.comment.authorId !== req.user.id) {
    return sendError(
      res,
      "Seul l'auteur peut modifier ce commentaire",
      "FORBIDDEN",
      403
    );
  }

  const body = req.body ?? {};
  const errors = validateCommentData(body);

  if (errors.length > 0) {
    return sendValidationError(res, "Données invalides", errors);
  }

  const comment = await prisma.comment.update({
    where: {
      id: req.comment.id,
      taskId: req.task.id,
      authorId: req.user.id,
    },
    data: {
      content: body.content.trim(),
    },
    include: commentInclude,
  });

  sendSuccess(res, "Commentaire modifié avec succès", {
    comment,
  });
};

/** DELETE /projects/:id/tasks/:taskId/comments/:commentId */
export const deleteComment = async (req, res) => {
  const isAuthor = req.comment.authorId === req.user.id;
  const isAdmin = isProjectAdmin(req.projectAccess);

  if (!isAuthor && !isAdmin) {
    return sendError(
      res,
      "Vous ne pouvez pas supprimer ce commentaire",
      "FORBIDDEN",
      403
    );
  }

  const result = await prisma.comment.deleteMany({
    where: {
      id: req.comment.id,
      taskId: req.task.id,
      ...(isAdmin ? {} : { authorId: req.user.id }),
    },
  });

  if (result.count === 0) {
    return sendError(
      res,
      "Commentaire non trouvé",
      "COMMENT_NOT_FOUND",
      404
    );
  }

  sendSuccess(res, "Commentaire supprimé avec succès");
};