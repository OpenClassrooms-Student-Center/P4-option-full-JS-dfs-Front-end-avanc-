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

/**
 * @openapi
 * /projects/{id}/tasks:
 *   post:
 *     summary: Créer une tâche
 *     tags: [Tâches]
 *     parameters:
 *       - $ref: '#/components/parameters/ProjectId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             allOf:
 *               - $ref: '#/components/schemas/TaskWriteInput'
 *               - type: object
 *                 required: [title]
 *     responses:
 *       201:
 *         description: Tâche créée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskResult'
 *       400:
 *         description: Données invalides ou assignations invalides
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectNotFound' }
 */
router.post("/", createTask);

/**
 * @openapi
 * /projects/{id}/tasks/{taskId}:
 *   put:
 *     summary: Modifier une tâche
 *     description: Mise à jour partielle. Si assigneeIds est fourni, il remplace les assignations existantes.
 *     tags: [Tâches]
 *     parameters:
 *       - $ref: '#/components/parameters/ProjectId'
 *       - $ref: '#/components/parameters/TaskId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TaskWriteInput'
 *     responses:
 *       200:
 *         description: Tâche modifiée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskResult'
 *       400:
 *         description: Données invalides ou assignations invalides
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404:
 *         description: Projet ou tâche introuvable
 */
router.put("/:taskId", updateTask);

/**
 * @openapi
 * /projects/{id}/tasks/{taskId}:
 *   delete:
 *     summary: Supprimer une tâche
 *     tags: [Tâches]
 *     description: Supprime également les assignations et commentaires associés.
 *     parameters:
 *       - $ref: '#/components/parameters/ProjectId'
 *       - $ref: '#/components/parameters/TaskId'
 *     responses:
 *       200:
 *         description: Tâche supprimée
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404:
 *         description: Projet ou tâche introuvable
 */
router.delete("/:taskId", deleteTask);

router.use("/:taskId/comments", commentRoutes);

export default router;
