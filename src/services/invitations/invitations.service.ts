import "server-only";
import { prisma } from "@/lib/db/prisma";
import { signJwt } from "@/lib/auth/jwt";
import { hashPassword } from "@/lib/auth/password";
import { setSessionCookie } from "@/lib/cookies";
import { getRoleDashboard } from "@/lib/utils";
import { notifyWorkspaceAndPlatform } from "@/services/notifications/notifications.service";
import type { Invitation, InvitationRole } from "@/generated/prisma";
import type { AcceptInvitationInput } from "@/lib/validation/schemas";

const INVITATION_EXPIRY_HOURS = 24;

// ─── Token helpers ────────────────────────────────────────────────────────────

/** Generate a cryptographically secure URL-safe random token. */
export function generateInvitationToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Compute a SHA-256 hash of the raw token for database storage. */
export async function hashInvitationToken(token: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(token);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// ─── Create Invitation ────────────────────────────────────────────────────────

export interface CreateInvitationOptions {
  email: string;
  role: InvitationRole;
  organizationId: string;
  invitedById: string;
}

export interface InvitationCreated {
  invitation: Invitation;
  rawToken: string;
  inviteUrl: string;
}

export async function createInvitation(
  opts: CreateInvitationOptions
): Promise<InvitationCreated> {
  const { email, role, organizationId, invitedById } = opts;

  // Check for an existing unexpired, unaccepted invitation for this email + org
  const existing = await prisma.invitation.findFirst({
    where: {
      email,
      organizationId,
      status: "PENDING",
      acceptedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (existing) {
    throw new InvitationError(
      "INVITATION_EXISTS",
      "An active invitation for this email already exists in this organisation",
      409
    );
  }

  const rawToken = generateInvitationToken();
  const tokenHash = await hashInvitationToken(rawToken);
  const expiresAt = new Date(
    Date.now() + INVITATION_EXPIRY_HOURS * 60 * 60 * 1000
  );

  const invitation = await prisma.$transaction(async (transaction) => {
    const created = await transaction.invitation.create({
      data: {
        tokenHash,
        email,
        role,
        organizationId,
        invitedById,
        expiresAt,
      },
    });
    await transaction.auditLog.create({
      data: {
        organizationId,
        userId: invitedById,
        action: "INVITATION_SENT",
        entityType: "Invitation",
        entityId: created.id,
        details: { email, role },
      },
    });
    await notifyWorkspaceAndPlatform(
      transaction,
      organizationId,
      {
        type: "SYSTEM",
        title: "Analyst invitation sent",
        message: `An Analyst invitation was sent to ${email}.`,
      },
      invitedById
    );
    return created;
  });

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.NODE_ENV === "production" ? "" : "http://localhost:3000");

  const inviteUrl = `${baseUrl}/invite/${rawToken}`;

  return { invitation, rawToken, inviteUrl };
}

// ─── Find Invitation by raw token ────────────────────────────────────────────

export async function findInvitationByToken(rawToken: string) {
  const tokenHash = await hashInvitationToken(rawToken);
  return prisma.invitation.findUnique({
    where: { tokenHash },
    include: { organization: true },
  });
}

// ─── Validate Invitation ──────────────────────────────────────────────────────

export function validateInvitation(invitation: Invitation | null): void {
  if (!invitation) {
    throw new InvitationError("NOT_FOUND", "Invitation not found", 404);
  }
  if (invitation.acceptedAt) {
    throw new InvitationError("ALREADY_ACCEPTED", "Invitation has already been used", 410);
  }
  if (invitation.status !== "PENDING") {
    throw new InvitationError("NOT_PENDING", "Invitation is no longer available", 410);
  }
  if (invitation.expiresAt < new Date()) {
    throw new InvitationError("EXPIRED", "Invitation has expired", 410);
  }
}

// ─── Accept Invitation ────────────────────────────────────────────────────────

export async function acceptInvitation(
  rawToken: string,
  input: AcceptInvitationInput
): Promise<{ redirectTo: string }> {
  const tokenHash = await hashInvitationToken(rawToken);

  const invitation = await prisma.invitation.findUnique({
    where: { tokenHash },
    include: { organization: true },
  });

  validateInvitation(invitation);

  // TypeScript narrowing — validated above
  const inv = invitation!;

  const passwordHash = await hashPassword(input.password);

  const result = await prisma.$transaction(async (tx) => {
    const claimed = await tx.invitation.updateMany({
      where: {
        id: inv.id,
        acceptedAt: null,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
      data: { acceptedAt: new Date(), status: "ACCEPTED" },
    });

    if (claimed.count !== 1) {
      throw new InvitationError(
        "ALREADY_ACCEPTED",
        "Invitation has already been used or has expired",
        410
      );
    }

    // Check if user already exists (shouldn't normally, but handle safely)
    let user = await tx.user.findUnique({ where: { email: inv.email } });

    if (user?.platformRole === "SUPER_ADMIN") {
      throw new InvitationError(
        "PLATFORM_ACCOUNT",
        "Platform administrator accounts cannot join an organization",
        409
      );
    }

    if (!user) {
      user = await tx.user.create({
        data: {
          name: input.fullName,
          email: inv.email,
          passwordHash,
          platformRole: "NONE",
          status: "ACTIVE",
        },
      });
    } else {
      // User exists — update name and passwordHash
      user = await tx.user.update({
        where: { id: user.id },
        data: { name: input.fullName, passwordHash, status: "ACTIVE" },
      });
    }

    // Prevent duplicate memberships
    const existingMembership = await tx.membership.findFirst({
      where: { userId: user.id, organizationId: inv.organizationId },
    });

    if (existingMembership) {
      throw new InvitationError(
        "ALREADY_MEMBER",
        "This user is already a member of the organisation",
        409
      );
    }

    const membershipRoles = await tx.membership.findMany({
      where: { userId: user.id },
      select: { role: true },
    });
    const conflictingRole = membershipRoles.some((membership) =>
      membership.role !== inv.role
    );
    if (conflictingRole) {
      throw new InvitationError(
        "ROLE_CONFLICT",
        "This account already has a different workspace role",
        409
      );
    }

    if (inv.role === "CLIENT") {
      const [existingOwnedOrganization, targetOrganization] = await Promise.all([
        tx.organization.findFirst({
          where: { ownerUserId: user.id },
          select: { id: true },
        }),
        tx.organization.findUnique({
          where: { id: inv.organizationId },
          select: { ownerUserId: true },
        }),
      ]);
      if (existingOwnedOrganization) {
        throw new InvitationError(
          "CLIENT_ALREADY_OWNS_WORKSPACE",
          "This Client account already owns a workspace",
          409
        );
      }
      if (targetOrganization?.ownerUserId) {
        throw new InvitationError(
          "WORKSPACE_ALREADY_OWNED",
          "This workspace already has a Client owner",
          409
        );
      }
      const ownerAssignment = await tx.organization.updateMany({
        where: { id: inv.organizationId, ownerUserId: null },
        data: { ownerUserId: user.id },
      });
      if (ownerAssignment.count !== 1) {
        throw new InvitationError(
          "WORKSPACE_ALREADY_OWNED",
          "This workspace already has a Client owner",
          409
        );
      }
    }

    const membership = await tx.membership.create({
      data: {
        userId: user.id,
        organizationId: inv.organizationId,
        role: inv.role,
      },
    });

    await tx.auditLog.create({
      data: {
        organizationId: inv.organizationId,
        userId: user.id,
        action: "INVITATION_ACCEPTED",
        entityType: "Invitation",
        entityId: inv.id,
        details: { role: inv.role },
      },
    });
    await notifyWorkspaceAndPlatform(
      tx,
      inv.organizationId,
      {
        type: "SYSTEM",
        title: "Workspace member joined",
        message: `${input.fullName} joined as an ${inv.role === "ANALYST" ? "Analyst" : "Client"}.`,
      },
      user.id
    );

    return { user, membership };
  });

  const { user, membership } = result;

  // Issue JWT and set cookie
  const token = await signJwt({
    sub: user.id,
    jti: crypto.randomUUID(),
    platformRole: "NONE",
    membershipId: membership.id,
    organizationId: inv.organizationId,
    membershipRole: inv.role,
    passwordVersion: user.passwordVersion,
  });

  await setSessionCookie(token);

  return {
    redirectTo: getRoleDashboard("NONE", inv.role),
  };
}

// ─── Error class ──────────────────────────────────────────────────────────────

export class InvitationError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "InvitationError";
  }
}
