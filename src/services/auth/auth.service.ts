import "server-only";
import { prisma } from "@/lib/db/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { signJwt } from "@/lib/auth/jwt";
import { setSessionCookie } from "@/lib/cookies";
import { getRoleDashboard } from "@/lib/utils";
import { findUserByEmail } from "@/services/users/users.service";
import {
  createPlatformNotifications,
  notifyUser,
} from "@/services/notifications/notifications.service";
import type { RegisterInput, LoginInput } from "@/lib/validation/schemas";
import type { AuthResult } from "@/types";
import type { Membership, Organization, User } from "@/generated/prisma";

type UserWithMemberships = User & {
  memberships: (Membership & { organization: Organization })[];
};

export async function issueUserSession(user: UserWithMemberships): Promise<void> {
  if (user.platformRole === "SUPER_ADMIN") {
    const token = await signJwt({
      sub: user.id,
      jti: crypto.randomUUID(),
      platformRole: "SUPER_ADMIN",
      passwordVersion: user.passwordVersion,
    });
    await setSessionCookie(token);
    return;
  }

  const activeMemberships = user.memberships.filter(
    (membership) =>
      membership.status === "ACTIVE" &&
      membership.organization.status === "ACTIVE" &&
      (membership.role !== "CLIENT" ||
        membership.organization.ownerUserId === user.id)
  );
  const ranked: ("ANALYST" | "CLIENT")[] = ["ANALYST", "CLIENT"];
  let selected = activeMemberships[0];
  for (const role of ranked) {
    const found = activeMemberships.find((membership) => membership.role === role);
    if (found) {
      selected = found;
      break;
    }
  }

  if (!selected) {
    throw new AuthServiceError("NO_MEMBERSHIP", "No active membership found", 403);
  }

  const token = await signJwt({
    sub: user.id,
    jti: crypto.randomUUID(),
    platformRole: "NONE",
    passwordVersion: user.passwordVersion,
    membershipId: selected.id,
    organizationId: selected.organizationId,
    membershipRole: selected.role,
  });
  await setSessionCookie(token);
}

// ─── Client Registration ──────────────────────────────────────────────────────

/**
 * Register a new CLIENT user with a new organisation.
 * Runs everything inside a Prisma transaction.
 * Automatically issues a JWT cookie.
 */
export async function registerClient(input: RegisterInput): Promise<AuthResult> {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new AuthServiceError("EMAIL_TAKEN", "Email is already registered", 409);
  }

  const passwordHash = await hashPassword(input.password);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: input.fullName,
        email: input.email,
        passwordHash,
        platformRole: "NONE",  // always NONE for public registration
      },
    });

    const org = await tx.organization.create({
      data: { name: input.organizationName, ownerUserId: user.id },
    });

    const membership = await tx.membership.create({
      data: {
        userId: user.id,
        organizationId: org.id,
        role: "CLIENT",  // always CLIENT — never trust client-supplied role
      },
    });

    await notifyUser(tx, user.id, org.id, {
      type: "SYSTEM",
      title: "Welcome to BizPulse",
      message: "Your Client workspace is ready.",
    });
    await createPlatformNotifications(tx, {
      type: "SYSTEM",
      title: "New Client workspace",
      message: `${org.name} was registered on the platform.`,
    });

    return { user, org, membership };
  });

  const { user, org, membership } = result;

  // Reload with relations for consistent return type
  const fullUser = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    include: { memberships: { include: { organization: true } } },
  });

  const token = await signJwt({
    sub: user.id,
    jti: crypto.randomUUID(),
    platformRole: "NONE",
    membershipId: membership.id,
    organizationId: org.id,
    membershipRole: "CLIENT",
    passwordVersion: user.passwordVersion,
  });

  await setSessionCookie(token);

  return {
    user: fullUser,
    membershipId: membership.id,
    organizationId: org.id,
    membershipRole: "CLIENT",
    redirectTo: "/client/dashboard",
  };
}

// ─── Login ────────────────────────────────────────────────────────────────────

/**
 * Authenticate any account type (SUPER_ADMIN, ANALYST, CLIENT).
 * Issues a JWT cookie on success.
 */
export async function loginUser(input: LoginInput): Promise<AuthResult> {
  console.time("find user");
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: { memberships: { include: { organization: true } } },
  });
  console.timeEnd("find user");

  // Generic error — don't reveal whether email exists
  const INVALID = new AuthServiceError(
    "INVALID_CREDENTIALS",
    "Invalid email or password",
    401
  );

  if (!user || !user.passwordHash) throw INVALID;

  console.time("check password");
  const passwordOk = await verifyPassword(input.password, user.passwordHash);
  console.timeEnd("check password");
  if (!passwordOk) throw INVALID;

  // ── SUPER_ADMIN: no membership needed ─────────────────────────────────────
  if (user.platformRole === "SUPER_ADMIN") {
    const token = await signJwt({
      sub: user.id,
      jti: crypto.randomUUID(),
      platformRole: "SUPER_ADMIN",
      passwordVersion: user.passwordVersion,
    });
    await setSessionCookie(token);
    return {
      user,
      redirectTo: "/platform/dashboard",
    };
  }

  // ── Organisation users ─────────────────────────────────────────────────────
  const activeMemberships = user.memberships.filter(
    (membership) =>
      membership.status === "ACTIVE" &&
      membership.organization.status === "ACTIVE" &&
      (membership.role !== "CLIENT" ||
        membership.organization.ownerUserId === user.id)
  );
  if (activeMemberships.length === 0) {
    throw new AuthServiceError("NO_MEMBERSHIP", "No active membership found", 403);
  }

  // If multiple active memberships exist, prioritize analyst access.
  const ranked: ("ANALYST" | "CLIENT")[] = ["ANALYST", "CLIENT"];
  let selected = activeMemberships[0];
  for (const role of ranked) {
    const found = activeMemberships.find((m) => m.role === role);
    if (found) { selected = found; break; }
  }

  const token = await signJwt({
    sub: user.id,
    jti: crypto.randomUUID(),
    platformRole: "NONE",
    passwordVersion: user.passwordVersion,
    membershipId: selected.id,
    organizationId: selected.organizationId,
    membershipRole: selected.role,
  });

  await setSessionCookie(token);

  return {
    user,
    membershipId: selected.id,
    organizationId: selected.organizationId,
    membershipRole: selected.role,
    redirectTo: getRoleDashboard("NONE", selected.role),
  };
}

// ─── Auth Service Error ───────────────────────────────────────────────────────

export class AuthServiceError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "AuthServiceError";
  }
}