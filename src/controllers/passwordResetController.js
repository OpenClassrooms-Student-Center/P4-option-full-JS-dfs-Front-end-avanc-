import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma.js";
import { sendEmail } from "../services/mailer.js";
import { isValidEmail, isValidPassword } from "../utils/validation.js";
import { sendSuccess, sendError } from "../utils/response.js";

const RESET_DURATION = 30 * 60 * 1000;

const hashToken = (token) =>
  createHash("sha256").update(token).digest("hex");

/**
 * Génère et envoie un lien de réinitialisation.
 */
const issuePasswordReset = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      tokenVersion: true,
    },
  });

  if (!user) return;

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);

  const resetUrl = new URL(
    "/reset-password",
    process.env.FRONTEND_URL
  );

  resetUrl.searchParams.set("token", token);

  const { count } = await prisma.user.updateMany({
    where: {
      id: user.id,
      email: user.email,
      tokenVersion: user.tokenVersion,
    },
    data: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: new Date(Date.now() + RESET_DURATION),
    },
  });

  if (count === 0) return;

  try {
    await sendEmail({
      to: user.email,
      subject: "Réinitialisation de votre mot de passe",
      text: `Réinitialisez votre mot de passe :\n${resetUrl}\n\nCe lien expire dans 30 minutes.`,
    });
  } catch (error) {
    await prisma.user.updateMany({
      where: {
        id: user.id,
        passwordResetTokenHash: tokenHash,
      },
      data: {
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
      },
    });

    throw error;
  }
};

/** POST /auth/forgot-password */
export const forgotPassword = (req, res) => {
  const email = req.body?.email;

  if (!isValidEmail(email) || email.length > 254) {
    return sendError(
      res,
      "Adresse e-mail invalide",
      "VALIDATION_ERROR",
      400
    );
  }

  sendSuccess(
    res,
    "Si un compte correspond à cette adresse, un e-mail sera envoyé.",
    undefined,
    202
  );

  // Le traitement SMTP ne retarde pas la réponse HTTP.
  void issuePasswordReset(email.toLowerCase()).catch(() => {
    console.error("Échec du traitement de réinitialisation.");
  });
};

/** POST /auth/reset-password */
export const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body ?? {};

  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/.test(token)
  ) {
    return sendError(
      res,
      "Lien invalide ou expiré",
      "INVALID_RESET_TOKEN",
      400
    );
  }

  if (!isValidPassword(newPassword) || newPassword.length > 72) {
    return sendError(
      res,
      "Le nouveau mot de passe ne respecte pas les critères requis",
      "VALIDATION_ERROR",
      400
    );
  }

  const tokenHash = hashToken(token);

  const user = await prisma.user.findUnique({
    where: { passwordResetTokenHash: tokenHash },
    select: {
      id: true,
      email: true,
      passwordResetExpiresAt: true,
    },
  });

  if (
    !user ||
    !user.passwordResetExpiresAt ||
    user.passwordResetExpiresAt <= new Date()
  ) {
    return sendError(
      res,
      "Lien invalide ou expiré",
      "INVALID_RESET_TOKEN",
      400
    );
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  const { count } = await prisma.user.updateMany({
    where: {
      id: user.id,
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { gt: new Date() },
    },
    data: {
      password: hashedPassword,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      tokenVersion: { increment: 1 },
    },
  });

  if (count === 0) {
    return sendError(
      res,
      "Lien invalide ou expiré",
      "INVALID_RESET_TOKEN",
      400
    );
  }

  sendSuccess(res, "Mot de passe réinitialisé avec succès");

  void sendEmail({
    to: user.email,
    subject: "Votre mot de passe a été modifié",
    text: "Votre mot de passe Abricot.co a été réinitialisé.",
  }).catch(() => {
    console.error("Échec de l'envoi de la confirmation.");
  });
};