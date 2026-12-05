import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db/prisma";
import { verifyJwt } from "@/lib/auth/jwt";
import { getSessionToken } from "@/lib/cookies";
import type {
  User,
  Membership,
  Organization,
  PlatformRole,
  MembershipRole,
} from "@/generated/prisma";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AuthUser = User & {
  memberships: (Membership & { organization: Organization })[];
};

export interface ActiveContext {
  user: AuthUser;
  membershipId?: string;
  organizationId?: string;
  organizationName?: string;
  membershipRole?: MembershipRole;
}

// ─── Core helper ─────────────────────────────────────────────────────────────

/**
 * Retrieve the currently authenticated user from the session cookie.
 * Returns null if unauthenticated or if the token is invalid/expired.
 * Always fetches from the database to get fresh roles.
 * cache() reuses the result within one page render, so layout and page
 * do not query the same user twice.
 */
export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const token = await getSessionToken();
  if (!token) return null;

  const payload = await verifyJwt(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: {
      memberships: {
        include: { organization: true },
      },
    },
  });

  if (user && user.status !== "ACTIVE") return null;

  if (
    user &&
    payload.passwordVersion !== undefined &&
    payload.passwordVersion !== user.passwordVersion
  ) {
    return null;
  }

  return user as AuthUser | null;
});

/**
 * Retrieve the authenticated user and throw a structured error if missing.
 */
export async function requireAuthentication(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("UNAUTHENTICATED", "Authentication required", 401);
  }
  return user;
}

/**
 * Require that the authenticated user has SUPER_ADMIN platform role.
 */
export async function requireSuperAdmin(): Promise<AuthUser> {
  const user = await requireAuthentication();
  if (user.platformRole !== "SUPER_ADMIN") {
    throw new AuthError("FORBIDDEN", "Super Admin access required", 403);
  }
  return user;
}

/**
 * Require a CLIENT membership selected by the authenticated session.
 */
export async function requireClientContext(): Promise<{
  user: AuthUser;
  membership: Membership & { organization: Organization };
}> {
  return requireWorkspaceContext(["CLIENT"]);
}

/**
 * Resolve the workspace selected by the authenticated session for read access.
 */
export async function requireWorkspaceContext(
  roles: MembershipRole[] = ["CLIENT", "ANALYST"]
): Promise<{
  user: AuthUser;
  membership: Membership & { organization: Organization };
}> {
  const user = await requireAuthentication();
  const token = await getSessionToken();
  const payload = token ? await verifyJwt(token) : null;

  if (!payload || payload.sub !== user.id) {
    throw new AuthError("UNAUTHENTICATED", "Authentication required", 401);
  }
  if (user.platformRole !== "NONE" || payload.platformRole !== "NONE") {
    throw new AuthError("FORBIDDEN", "Client access required", 403);
  }

  const activeMemberships = user.memberships.filter(
    (membership) =>
      roles.includes(membership.role) &&
      membership.status === "ACTIVE" &&
      membership.organization.status === "ACTIVE" &&
      (membership.role !== "CLIENT" ||
        membership.organization.ownerUserId === user.id)
  );
  const membership = payload.membershipId
    ? activeMemberships.find((item) => item.id === payload.membershipId)
    : activeMemberships.length === 1
      ? activeMemberships[0]
      : undefined;

  if (
    !membership ||
    (payload.organizationId && payload.organizationId !== membership.organizationId)
  ) {
    throw new AuthError("FORBIDDEN", "Active workspace membership required", 403);
  }

  return { user, membership };
}

/**
 * Require that the authenticated user is a member of the given organisation
 * with one of the specified roles.
 */
export async function requireOrganizationRole(
  organizationId: string,
  roles: MembershipRole[]
): Promise<{ user: AuthUser; membership: Membership & { organization: Organization } }> {
  const user = await requireAuthentication();

  const membership = user.memberships.find(
    (m) =>
      m.organizationId === organizationId &&
      roles.includes(m.role) &&
      m.status === "ACTIVE" &&
      m.organization.status === "ACTIVE" &&
      (m.role !== "CLIENT" || m.organization.ownerUserId === user.id)
  );

  if (!membership) {
    throw new AuthError(
      "FORBIDDEN",
      "You do not have the required role in this organisation",
      403
    );
  }

  return { user, membership };
}

export async function requireDashboardAccess(
  platformRole: PlatformRole,
  membershipRole?: MembershipRole
): Promise<ActiveContext> {
  const user = await requireAuthentication();

  if (platformRole === "SUPER_ADMIN") {
    if (user.platformRole !== "SUPER_ADMIN") {
      throw new AuthError("FORBIDDEN", "Super Admin access required", 403);
    }
    return { user };
  }

  if (user.platformRole === "SUPER_ADMIN") {
    throw new AuthError("FORBIDDEN", "Organisation membership required", 403);
  }

  const membership = user.memberships.find(
    (item) =>
      item.role === membershipRole &&
      item.status === "ACTIVE" &&
      item.organization.status === "ACTIVE" &&
      (item.role !== "CLIENT" || item.organization.ownerUserId === user.id)
  );
  if (!membership) {
    throw new AuthError("FORBIDDEN", "Required organisation membership not found", 403);
  }

  return {
    user,
    membershipId: membership.id,
    organizationId: membership.organizationId,
    organizationName: membership.organization.name,
    membershipRole: membership.role,
  };
}

/**
 * Determine the active context for a user based on their JWT payload.
 * For SUPER_ADMIN: no membership context needed.
 * For others: use the first eligible membership (safe deterministic selection).
 */
export async function getActiveContext(
  platformRole: PlatformRole,
  membershipId?: string
): Promise<ActiveContext | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  if (platformRole === "SUPER_ADMIN") {
    return { user };
  }

  let membership: (Membership & { organization: Organization }) | undefined;

  if (membershipId) {
    membership = user.memberships.find(
      (m) =>
        m.id === membershipId &&
        m.status === "ACTIVE" &&
        m.organization.status === "ACTIVE" &&
        (m.role !== "CLIENT" || m.organization.ownerUserId === user.id)
    );
  }

  // Fallback: use the first membership if there's exactly one
  if (!membership && user.memberships.length === 1) {
    membership = user.memberships.find(
      (m) => m.status === "ACTIVE" && m.organization.status === "ACTIVE"
        && (m.role !== "CLIENT" || m.organization.ownerUserId === user.id)
    );
  }

  if (!membership) return null;

  return {
    user,
    membershipId: membership.id,
    organizationId: membership.organizationId,
    organizationName: membership.organization.name,
    membershipRole: membership.role,
  };
}

// ─── Auth Error ───────────────────────────────────────────────────────────────

export class AuthError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "AuthError";
  }
}
