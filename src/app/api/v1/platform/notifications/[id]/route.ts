import { z } from "zod";
import { runPlatformApi } from "@/lib/api/responses";
import { notificationReadSchema } from "@/lib/validation/schemas";
import { markPlatformNotificationRead } from "@/services/notifications/notifications.service";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  return runPlatformApi(
    "PATCH /api/v1/platform/notifications/[id]",
    "Failed to update platform notification",
    async (actor) =>
      markPlatformNotificationRead(
        actor.id,
        z.string().cuid().parse(id),
        notificationReadSchema.parse(await request.json()).read
      )
  );
}
