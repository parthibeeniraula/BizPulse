import { NextRequest } from "next/server";
import { loginSchema } from "@/lib/validation/schemas";
import { loginUser, AuthServiceError } from "@/services/auth/auth.service";
import { apiError, apiSuccess, apiValidationError, formatZodError } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return apiValidationError(formatZodError(parsed.error));
    }

    const result = await loginUser(parsed.data);

    return apiSuccess({
      redirectTo: result.redirectTo,
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        platformRole: result.user.platformRole,
      },
    });
  } catch (err) {
    if (err instanceof AuthServiceError) {
      return apiError(err.message, err.status);
    }
    console.error("[POST /api/v1/auth/login]", err);
    // Generic error — don't reveal internals
    return apiError("Invalid email or password", 401);
  }
}
