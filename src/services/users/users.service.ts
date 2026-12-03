import "server-only";
import { prisma } from "@/lib/db/prisma";
import { ApiRequestError } from "@/lib/api/responses";
import type { User } from "@/generated/prisma";

/**
 * Find a user by their email address.
 * Returns null if not found.
 */
export async function findUserByEmail(email: string): Promise<User | null> {
  return prisma.user.findUnique({ where: { email } });
}

/**
 * Find a user by their ID, including memberships and organisations.
 */
export async function findUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: {
      memberships: { include: { organization: true } },
    },
  });
}

/**
 * Check whether a SUPER_ADMIN already exists on the platform.
 */
export async function superAdminExists(): Promise<boolean> {
  const count = await prisma.user.count({
    where: { platformRole: "SUPER_ADMIN" },
  });
  return count > 0;
}

export async function updateUserProfile(
  userId: string,
  data: { name: string; email: string }
) {
  const existing = await prisma.user.findFirst({
    where: {
      id: { not: userId },
      email: { equals: data.email, mode: "insensitive" },
    },
    select: { id: true },
  });
  if (existing) throw new ApiRequestError("That email address is already in use.", 409);

  try {
    return await prisma.$transaction(async (transaction) => {
      const user = await transaction.user.update({
        where: { id: userId },
        data,
        select: { id: true, name: true, email: true, platformRole: true },
      });
      await transaction.auditLog.create({
        data: {
          userId,
          action: "USER_PROFILE_UPDATED",
          entityType: "User",
          entityId: userId,
          details: { updatedFields: Object.keys(data) },
        },
      });
      return user;
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new ApiRequestError("That email address is already in use.", 409);
    }
    throw error;
  }
}
