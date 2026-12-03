import { NextRequest } from "next/server";
import {
  findInvitationByToken,
  validateInvitation,
  acceptInvitation,
  InvitationError,
} from "@/services/invitations/invitations.service";
import { acceptInvitationSchema } from "@/lib/validation/schemas";
import { apiError, apiSuccess, apiValidationError, formatZodError } from "@/lib/utils";

type Params = { params: Promise<{ token: string }> };

/**
 * GET /api/v1/invitations/[token]
 * Returns safe invitation details for the acceptance page.
 * Does NOT reveal tokenHash.
 */
export async function GET(_request: NextRequest, { params }: Params) {
  const { token } = await params;

  try {
    const invitation = await findInvitationByToken(token);
    validateInvitation(invitation);

    return apiSuccess({
      email: invitation!.email,
      role: invitation!.role,
      organizationName: invitation!.organization.name,
      expiresAt: invitation!.expiresAt,
    });
  } catch (err) {
    if (err instanceof InvitationError) return apiError(err.message, err.status);
    return apiError("Failed to fetch invitation", 500);
  }
}

/**
 * POST /api/v1/invitations/[token]
 * Accept an invitation — creates user + membership atomically.
 */
export async function POST(request: NextRequest, { params }: Params) {
  const { token } = await params;

  try {
    const body = await request.json();
    const parsed = acceptInvitationSchema.safeParse(body);

    if (!parsed.success) {
      return apiValidationError(formatZodError(parsed.error));
    }

    const result = await acceptInvitation(token, parsed.data);

    return apiSuccess({ redirectTo: result.redirectTo });
  } catch (err) {
    if (err instanceof InvitationError) return apiError(err.message, err.status);
    console.error("[POST /api/v1/invitations/[token]]", err);
    return apiError("Failed to accept invitation", 500);
  }
}
