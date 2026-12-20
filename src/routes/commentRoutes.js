import { Router } from "express";
import {
  getComments,
  getComment,
  createComment,
  updateComment,
  deleteComment,
} from "../controllers/commentController.js";
import {
  requireTaskAccess,
  requireCommentAccess,
} from "../middleware/commentAccess.js";

const router = Router({ mergeParams: true });

router.use(requireTaskAccess);

/**
 * @openapi
 * /projects/{id}/tasks/{taskId}/comments:
 *   parameters:
 *     - $ref: '#/components/parameters/ProjectId'
 *     - $ref: '#/components/parameters/TaskId'
 *   get:
 *     summary: Récupérer les commentaires d'une tâche
 *     tags: [Commentaires]
 *     responses:
 *       200:
 *         description: Liste chronologique des commentaires
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         comments:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/Comment'
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404:
 *         description: Projet ou tâche introuvable
 *   post:
 *     summary: Ajouter un commentaire
 *     tags: [Commentaires]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CommentWriteInput'
 *     responses:
 *       201:
 *         description: Commentaire créé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CommentResult'
 *       400: { $ref: '#/components/responses/ValidationFailed' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404:
 *         description: Projet ou tâche introuvable
 */
router.get("/", getComments);
router.post("/", createComment);

/**
 * @openapi
 * /projects/{id}/tasks/{taskId}/comments/{commentId}:
 *   parameters:
 *     - $ref: '#/components/parameters/ProjectId'
 *     - $ref: '#/components/parameters/TaskId'
 *     - $ref: '#/components/parameters/CommentId'
 *   get:
 *     summary: Récupérer un commentaire
 *     tags: [Commentaires]
 *     responses:
 *       200:
 *         description: Commentaire récupéré
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CommentResult'
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404:
 *         description: Ressource introuvable
 *   put:
 *     summary: Modifier un commentaire (auteur uniquement)
 *     tags: [Commentaires]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CommentWriteInput'
 *     responses:
 *       200:
 *         description: Commentaire modifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CommentResult'
 *       400: { $ref: '#/components/responses/ValidationFailed' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404:
 *         description: Ressource introuvable
 *   delete:
 *     summary: Supprimer un commentaire (auteur ou administrateur)
 *     tags: [Commentaires]
 *     responses:
 *       200:
 *         description: Commentaire supprimé
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404:
 *         description: Ressource introuvable
 */
router.get("/:commentId", requireCommentAccess, getComment);
router.put("/:commentId", requireCommentAccess, updateComment);
router.delete("/:commentId", requireCommentAccess, deleteComment);

export default router;