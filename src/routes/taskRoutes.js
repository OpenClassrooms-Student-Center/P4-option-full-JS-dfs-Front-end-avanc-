import { Router } from "express";
import { getTasks, getTask, createTask, updateTask, deleteTask } from "../controllers/taskController.js";
import commentRoutes from "./commentRoutes.js";

// mergeParams : donne accès au paramètre :id défini dans projectRoutes
const router = Router({ mergeParams: true });

/**
 * @openapi
 * /projects/{id}/tasks:
 *   get:
 *     summary: Récupérer les tâches d'un projet par ordre d'urgence
 *     tags: [Tâches]
 *     parameters:
 *       - $ref: '#/components/parameters/ProjectId'
 *     responses:
 *       200:
 *         description: Liste des tâches du projet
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
 *                         tasks:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/Task'
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectNotFound' }
 */
router.get("/", getTasks);

/**
 * @openapi
 * /projects/{id}/tasks/{taskId}:
 *   get:
 *     summary: Récupérer une tâche appartenant au projet
 *     tags: [Tâches]
 *     parameters:
 *       - $ref: '#/components/parameters/ProjectId'
 *       - $ref: '#/components/parameters/TaskId'
 *     responses:
 *       200:
 *         description: Détail de la tâche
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
 *                         task:
 *                           $ref: '#/components/schemas/Task'
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404:
 *         description: Projet ou tâche introuvable dans le projet
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Tâche non trouvée"
 *               error: TASK_NOT_FOUND
 */
router.get("/:taskId", getTask);

// TODO (étudiant) : documenter ces routes (annotations @openapi, voir les autres fichiers de routes)
router.post("/", createTask);
router.put("/:taskId", updateTask);
router.delete("/:taskId", deleteTask);

router.use("/:taskId/comments", commentRoutes);

export default router;
