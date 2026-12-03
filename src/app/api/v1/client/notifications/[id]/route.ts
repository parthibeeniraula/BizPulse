import { NextRequest } from "next/server";
import { z } from "zod";
import { runWorkspaceReadApi } from "@/lib/api/responses";
import { notificationReadSchema } from "@/lib/validation/schemas";
import { markClientNotificationRead } from "@/services/client/client-dashboard.service";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  return runWorkspaceReadApi(
    "PATCH /api/v1/client/notifications/[id]",
    "Failed to update notification",
    async (context) => {
      const { read } = notificationReadSchema.parse(await request.json());
      return markClientNotificationRead(context, z.string().cuid().parse(id), read);
    }
  );
}
