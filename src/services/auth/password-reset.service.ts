import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/db/prisma";

export const PASSWORD_RESET_MESSAGE =
  "If an account exists with this email, password reset instructions will be sent.";

export function createPasswordResetToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashPasswordResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createPasswordResetRequest(email: string): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) return null;

  const rawToken = createPasswordResetToken();
  await prisma.passwordResetToken.create({
    data: {
      tokenHash: hashPasswordResetToken(rawToken),
      userId: user.id,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    },
  });

  return rawToken;
}

export async function consumePasswordResetToken(
  token: string,
  passwordHash: string
): Promise<boolean> {
  const tokenHash = hashPasswordResetToken(token);
  const now = new Date();

  return prisma.$transaction(async (tx) => {
    const resetToken = await tx.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, expiresAt: true, usedAt: true },
    });

    if (!resetToken || resetToken.usedAt || resetToken.expiresAt <= now) {
      return false;
    }

    const claimed = await tx.passwordResetToken.updateMany({
      where: {
        id: resetToken.id,
        usedAt: null,
        expiresAt: { gt: now },
      },
      data: { usedAt: now },
    });

    if (claimed.count !== 1) return false;

    await tx.user.update({
      where: { id: resetToken.userId },
      data: {
        passwordHash,
        passwordVersion: { increment: 1 },
      },
    });

    return true;
  });
}
