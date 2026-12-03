import { NextRequest } from "next/server";
import { registerSchema } from "@/lib/validation/schemas";
import { registerClient, AuthServiceError } from "@/services/auth/auth.service";
import { apiError, apiSuccess, apiValidationError, formatZodError } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return apiValidationError(formatZodError(parsed.error));
    }

    const result = await registerClient(parsed.data);

    return apiSuccess(
      {
        redirectTo: result.redirectTo,
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
        },
      },
      201
    );
  } catch (err) {
    if (err instanceof AuthServiceError) {
      return apiError(err.message, err.status);
    }
    console.error("[POST /api/v1/auth/register]", err);
    return apiError("Registration failed. Please try again.", 500);
  }
}
