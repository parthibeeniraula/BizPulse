import { NextRequest } from "next/server";
import { hashPassword } from "@/lib/auth/password";
import { clearSessionCookie } from "@/lib/cookies";
import { resetPasswordSchema } from "@/lib/validation/reset-password";
import { apiError, apiSuccess, apiValidationError, formatZodError } from "@/lib/utils";
import { consumePasswordResetToken } from "@/services/auth/password-reset.service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return apiValidationError(formatZodError(parsed.error));
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);
    const consumed = await consumePasswordResetToken(parsed.data.token, passwordHash);
    if (!consumed) return apiError("This reset link is invalid or has expired.", 400);

    await clearSessionCookie();
    return apiSuccess({
      message: "Your password has been reset successfully. Please log in with your new password.",
    });
  } catch (error) {
    console.error("[POST /api/v1/auth/reset-password]", error);
    return apiError("Unable to reset password. Please try again.", 500);
  }
}
