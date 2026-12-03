import { NextRequest } from "next/server";
import { forgotPasswordSchema } from "@/lib/validation/reset-password";
import { apiSuccess, apiValidationError, formatZodError } from "@/lib/utils";
import {
  createPasswordResetRequest,
  PASSWORD_RESET_MESSAGE,
} from "@/services/auth/password-reset.service";
import { deliverPasswordResetEmail } from "@/services/email/password-reset-email.service";

const attempts = new Map<string, number[]>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  attempts.set(key, recent);
  return recent.length > MAX_ATTEMPTS;
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return apiValidationError(formatZodError(parsed.error));
  }

  const email = parsed.data.email.trim().toLowerCase();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rateLimitKey = `${ip}:${email}`;
  if (isRateLimited(rateLimitKey)) {
    return apiSuccess({ message: PASSWORD_RESET_MESSAGE });
  }

  try {
    const token = await createPasswordResetRequest(email);
    if (!token) return apiSuccess({ message: PASSWORD_RESET_MESSAGE });

    const delivery = await deliverPasswordResetEmail(email, token);
    return apiSuccess({
      message: PASSWORD_RESET_MESSAGE,
      ...(delivery.resetUrl ? { developmentResetUrl: delivery.resetUrl } : {}),
    });
  } catch (error) {
    console.error("[POST /api/v1/auth/forgot-password]", error);
    return apiSuccess({ message: PASSWORD_RESET_MESSAGE });
  }
}
