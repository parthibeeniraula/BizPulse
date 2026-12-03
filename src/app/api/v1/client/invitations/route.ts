import { NextRequest } from "next/server";
import { runClientApi } from "@/lib/api/responses";
import { clientInvitationSchema } from "@/lib/validation/schemas";
import { createInvitation } from "@/services/invitations/invitations.service";
import { listClientInvitations } from "@/services/client/client-dashboard.service";

export async function GET() {
  return runClientApi(
    "GET /api/v1/client/invitations",
    "Failed to list invitations",
    ({ membership }) => listClientInvitations(membership.organizationId)
  );
}

export async function POST(request: NextRequest) {
  return runClientApi(
    "POST /api/v1/client/invitations",
    "Failed to create invitation",
    async ({ user, membership }) => {
      const { email } = clientInvitationSchema.parse(await request.json());
      const result = await createInvitation({
        email,
        role: "ANALYST",
        organizationId: membership.organizationId,
        invitedById: user.id,
      });

      return {
        id: result.invitation.id,
        email: result.invitation.email,
        role: result.invitation.role,
        expiresAt: result.invitation.expiresAt,
        ...(process.env.NODE_ENV !== "production"
          ? { inviteUrl: result.inviteUrl }
          : {}),
      };
    }
  );
}
