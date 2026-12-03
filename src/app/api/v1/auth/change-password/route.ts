import { NextRequest } from "next/server";
import { changePasswordSchema, type ChangePasswordInput } from "@/lib/validation/schemas";
import { requireAuthentication, AuthError } from "@/lib/auth/session";
import { verifyPassword, hashPassword } from "@/lib/auth/password";
import { clearSessionCookie } from "@/lib/cookies";
import { prisma } from "@/lib/db/prisma";
import { apiError, apiSuccess, apiValidationError, formatZodError } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthentication();
    const body = await request.json();
    const parsed = changePasswordSchema.safeParse(body);

    if (!parsed.success) {
      return apiValidationError(formatZodError(parsed.error));
    }

    const input: ChangePasswordInput = parsed.data;
    if (!user.passwordHash) {
      return apiError("This account does not have a password configured.", 400);
    }

    const currentPasswordMatches = await verifyPassword(input.currentPassword, user.passwordHash);
    if (!currentPasswordMatches) {
      return apiError("Current password is incorrect.", 400);
    }

    if (await verifyPassword(input.newPassword, user.passwordHash)) {
      return apiError("New password must be different from the current password.", 400);
    }

    const passwordHash = await hashPassword(input.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordVersion: { increment: 1 },
      },
      include: { memberships: { include: { organization: true } } },
    });

    await clearSessionCookie();
    return apiSuccess({
      message: "Your password has been changed successfully. Please log in again using your new password.",
    });
  } catch (error) {
    if (error instanceof AuthError) return apiError(error.message, error.status);
    console.error("[POST /api/v1/auth/change-password]", error);
    return apiError("Unable to change password. Please try again.", 500);
  }
}
