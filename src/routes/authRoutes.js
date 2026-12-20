import { Router } from "express";
import { register, login, getProfile, updateProfile, updatePassword } from "../controllers/authController.js";
import { authenticateToken } from "../middleware/auth.js";

import { rateLimit } from "express-rate-limit";
import {
  forgotPassword,
  resetPassword,
} from "../controllers/passwordResetController.js";

const router = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Inscription d'un nouvel utilisateur
 *     tags: [Authentification]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email, example: "john@example.com" }
 *               password: { type: string, example: "P@ssword123", description: "8 caractères min., majuscule, minuscule, chiffre et caractère spécial (@$!%*?&)" }
 *               name: { type: string, example: "John Doe" }
 *     responses:
 *       201:
 *         description: Utilisateur créé, token renvoyé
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
 *                         user: { $ref: '#/components/schemas/Profile' }
 *                         token: { type: string }
 *       400: { $ref: '#/components/responses/ValidationFailed' }
 *       409:
 *         description: Email déjà utilisé (EMAIL_ALREADY_EXISTS)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.post("/register", register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Connexion d'un utilisateur
 *     tags: [Authentification]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email, example: "alice@example.com" }
 *               password: { type: string, example: "P@ssword123" }
 *     responses:
 *       200:
 *         description: Connexion réussie, token renvoyé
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
 *                         user: { $ref: '#/components/schemas/Profile' }
 *                         token: { type: string }
 *       400: { $ref: '#/components/responses/ValidationFailed' }
 *       401:
 *         description: Identifiants incorrects (INVALID_CREDENTIALS)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.post("/login", login);

/**
 * @openapi
 * /auth/profile:
 *   get:
 *     summary: Profil de l'utilisateur connecté
 *     tags: [Authentification]
 *     responses:
 *       200:
 *         description: Profil récupéré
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
 *                         user: { $ref: '#/components/schemas/Profile' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   put:
 *     summary: Modifier le nom et/ou l'email de l'utilisateur connecté
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string, example: "Alice M." }
 *               email: { type: string, format: email }
 *     responses:
 *       200:
 *         description: Profil mis à jour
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
 *                         user: { $ref: '#/components/schemas/Profile' }
 *       400: { $ref: '#/components/responses/ValidationFailed' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       409:
 *         description: Email déjà utilisé (EMAIL_ALREADY_EXISTS)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.get("/profile", authenticateToken, getProfile);
router.put("/profile", authenticateToken, updateProfile);

/**
 * @openapi
 * /auth/password:
 *   put:
 *     summary: Modifier le mot de passe de l'utilisateur connecté
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword: { type: string }
 *               newPassword: { type: string }
 *     responses:
 *       200:
 *         description: Mot de passe modifié
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Success' }
 *       400: { $ref: '#/components/responses/ValidationFailed' }
 *       401:
 *         description: Non authentifié ou mot de passe actuel incorrect (INVALID_CURRENT_PASSWORD)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.put("/password", authenticateToken, updatePassword);


const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Trop de tentatives. Réessayez plus tard.",
    error: "RATE_LIMIT_EXCEEDED",
  },
});

const accountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: (req) => typeof req.body?.email !== "string",
  keyGenerator: (req) => req.body.email.trim().toLowerCase(),
  message: {
    success: false,
    message: "Trop de tentatives. Réessayez plus tard.",
    error: "RATE_LIMIT_EXCEEDED",
  },
});

/**
 * @openapi
 * /auth/forgot-password:
 *   post:
 *     summary: Demander un lien de réinitialisation
 *     tags: [Authentification]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email }
 *     responses:
 *       202:
 *         description: Demande acceptée
 *       400:
 *         description: Adresse e-mail invalide
 *       429:
 *         description: Trop de tentatives
 */
router.post(
  "/forgot-password",
  resetLimiter,
  accountLimiter,
  forgotPassword
);

/**
 * @openapi
 * /auth/reset-password:
 *   post:
 *     summary: Réinitialiser le mot de passe
 *     tags: [Authentification]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, newPassword]
 *             properties:
 *               token: { type: string }
 *               newPassword: { type: string, format: password }
 *     responses:
 *       200:
 *         description: Mot de passe réinitialisé
 *       400:
 *         description: Token invalide ou mot de passe non conforme
 *       429:
 *         description: Trop de tentatives
 */
router.post("/reset-password", resetLimiter, resetPassword);

export default router;
