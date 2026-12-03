import { runPlatformApi } from "@/lib/api/responses";
import { notificationReadSchema } from "@/lib/validation/schemas";
import { markPlatformNotificationsRead, listPlatformNotifications } from "@/services/notifications/notifications.service";

export async function GET() {
  return runPlatformApi(
    "GET /api/v1/platform/notifications",
    "Failed to list platform notifications",
    (actor) => listPlatformNotifications(actor.id)
  );
}

export async function PATCH(request: Request) {
  return runPlatformApi(
    "PATCH /api/v1/platform/notifications",
    "Failed to update platform notifications",
    async (actor) =>
      markPlatformNotificationsRead(
        actor.id,
        notificationReadSchema.parse(await request.json()).read
      )
  );
}
