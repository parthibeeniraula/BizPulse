import "server-only";
import { ApiRequestError } from "@/lib/api/errors";
import { prisma } from "@/lib/db/prisma";
import type { NotificationType, Prisma } from "@/generated/prisma";

type NotificationTransaction = Prisma.TransactionClient;

export interface NotificationEvent {
  type: NotificationType;
  title: string;
  message: string;
}

export async function notifyWorkspaceAndPlatform(
  transaction: NotificationTransaction,
  organizationId: string,
  event: NotificationEvent,
  excludeUserId?: string
) {
  const [members, platformAdmins] = await Promise.all([
    transaction.membership.findMany({
      where: {
        organizationId,
        status: "ACTIVE",
        organization: { status: "ACTIVE" },
        ...(excludeUserId ? { userId: { not: excludeUserId } } : {}),
      },
      select: { userId: true },
    }),
    transaction.user.findMany({
      where: { platformRole: "SUPER_ADMIN", status: "ACTIVE" },
      select: { id: true },
    }),
  ]);

  const data = [
    ...members.map(({ userId }) => ({
      userId,
      organizationId,
      ...event,
    })),
    ...platformAdmins.map(({ id }) => ({
      userId: id,
      organizationId: null,
      ...event,
    })),
  ];

  if (data.length > 0) {
    await transaction.notification.createMany({ data });
  }
}

export async function notifyUser(
  transaction: NotificationTransaction,
  userId: string,
  organizationId: string | null,
  event: NotificationEvent
) {
  await transaction.notification.create({
    data: { userId, organizationId, ...event },
  });
}

export async function createPlatformNotifications(
  transaction: NotificationTransaction,
  event: NotificationEvent
) {
  const platformAdmins = await transaction.user.findMany({
    where: { platformRole: "SUPER_ADMIN", status: "ACTIVE" },
    select: { id: true },
  });

  if (platformAdmins.length > 0) {
    await transaction.notification.createMany({
      data: platformAdmins.map(({ id }) => ({
        userId: id,
        organizationId: null,
        ...event,
      })),
    });
  }
}

export async function listPlatformNotifications(userId: string) {
  return prisma.notification.findMany({
    where: { userId, organizationId: null },
    orderBy: { createdAt: "desc" },
    take: 25,
    select: {
      id: true,
      type: true,
      title: true,
      message: true,
      readAt: true,
      createdAt: true,
    },
  });
}

export async function markPlatformNotificationRead(
  userId: string,
  id: string,
  read: boolean
) {
  const updated = await prisma.notification.updateMany({
    where: { id, userId, organizationId: null },
    data: { readAt: read ? new Date() : null },
  });
  if (updated.count !== 1) {
    throw new ApiRequestError("Notification not found", 404);
  }
  return prisma.notification.findUniqueOrThrow({
    where: { id },
    select: { id: true, readAt: true },
  });
}

export async function markPlatformNotificationsRead(userId: string, read: boolean) {
  const result = await prisma.notification.updateMany({
    where: { userId, organizationId: null, readAt: read ? null : { not: null } },
    data: { readAt: read ? new Date() : null },
  });
  return { updated: result.count };
}
