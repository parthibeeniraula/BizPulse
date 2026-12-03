import { getCurrentUser } from "@/lib/auth/session";
import { apiError, apiSuccess } from "@/lib/utils";
import { getSessionToken } from "@/lib/cookies";
import { verifyJwt } from "@/lib/auth/jwt";
import { runAuthenticatedApi } from "@/lib/api/responses";
import { profileUpdateSchema } from "@/lib/validation/schemas";
import { updateUserProfile } from "@/services/users/users.service";

export async function GET() {
  try {
    const token = await getSessionToken();
    if (!token) return apiError("Unauthenticated", 401);

    const payload = await verifyJwt(token);
    if (!payload) return apiError("Invalid session", 401);

    const user = await getCurrentUser();
    if (!user) return apiError("User not found", 401);

    // Find the active membership from JWT payload
    const activeMembership = payload.membershipId
      ? user.memberships.find(
          (m) =>
            m.id === payload.membershipId &&
            m.status === "ACTIVE" &&
            m.organization.status === "ACTIVE" &&
            (m.role !== "CLIENT" || m.organization.ownerUserId === user.id)
        )
      : undefined;

    return apiSuccess({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        platformRole: user.platformRole,
        createdAt: user.createdAt,
      },
      activeOrganizationId: activeMembership?.organizationId,
      activeOrganizationName: activeMembership?.organization.name,
      membershipRole: activeMembership?.role,
      membershipId: activeMembership?.id,
    });
  } catch {
    return apiError("Failed to fetch user information", 500);
  }
}

export async function PATCH(request: Request) {
  return runAuthenticatedApi(
    "PATCH /api/v1/auth/me",
    "Failed to update user profile",
    async (user) =>
      updateUserProfile(user.id, profileUpdateSchema.parse(await request.json()))
  );
}
