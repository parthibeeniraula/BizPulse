import { ZodError } from "zod";
import { AuthError } from "@/lib/auth/session";
import { apiError, apiValidationError, formatZodError } from "@/lib/utils";
import { InvitationError } from "@/services/invitations/invitations.service";
import { ApiRequestError } from "@/lib/api/errors";
import {
  requireAuthentication,
  requireClientContext,
  requireSuperAdmin,
  requireWorkspaceContext,
} from "@/lib/auth/session";
import { apiSuccess } from "@/lib/utils";
import type { NextResponse } from "next/server";
import type { AuthUser } from "@/lib/auth/session";
import type { Membership, Organization } from "@/generated/prisma";

type ClientContext = {
  user: AuthUser;
  membership: Membership & { organization: Organization };
};

export { ApiRequestError } from "@/lib/api/errors";

function failure(error: unknown, operation: string, fallback: string): NextResponse {
  if (
    error instanceof AuthError ||
    error instanceof ApiRequestError ||
    error instanceof InvitationError
  ) {
    return apiError(error.message, error.status);
  }
  if (error instanceof ZodError) {
    return apiValidationError(formatZodError(error));
  }
  if (error instanceof SyntaxError) {
    return apiError("Invalid JSON request body", 400);
  }

  console.error(`[${operation}]`, error);
  return apiError(fallback, 500);
}

export async function runPlatformApi<T>(
  operation: string,
  fallback: string,
  handler: (actor: AuthUser) => Promise<T>
): Promise<NextResponse> {
  try {
    const actor = await requireSuperAdmin();
    return apiSuccess(await handler(actor));
  } catch (error) {
    return failure(error, operation, fallback);
  }
}

export async function runAuthenticatedApi<T>(
  operation: string,
  fallback: string,
  handler: (user: AuthUser) => Promise<T>
): Promise<NextResponse> {
  try {
    const user = await requireAuthentication();
    return apiSuccess(await handler(user));
  } catch (error) {
    return failure(error, operation, fallback);
  }
}

export async function runClientApi<T>(
  operation: string,
  fallback: string,
  handler: (context: ClientContext) => Promise<T>
): Promise<NextResponse> {
  try {
    return apiSuccess(await handler(await requireClientContext()));
  } catch (error) {
    return failure(error, operation, fallback);
  }
}

export async function runWorkspaceReadApi<T>(
  operation: string,
  fallback: string,
  handler: (context: ClientContext) => Promise<T>
): Promise<NextResponse> {
  try {
    return apiSuccess(await handler(await requireWorkspaceContext()));
  } catch (error) {
    return failure(error, operation, fallback);
  }
}

