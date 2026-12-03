import { notificationReadSchema } from "@/lib/validation/schemas";
import { runWorkspaceReadApi } from "@/lib/api/responses";
import {
  listClientNotifications,
  markClientNotificationsRead,
} from "@/services/client/client-dashboard.service";

export async function GET() {
  return runWorkspaceReadApi(
    "GET /api/v1/client/notifications",
    "Failed to list notifications",
    listClientNotifications
  );
}

export async function PATCH(request: Request) {
  return runWorkspaceReadApi(
    "PATCH /api/v1/client/notifications",
    "Failed to update notifications",
    async (context) =>
      markClientNotificationsRead(
        context,
        notificationReadSchema.parse(await request.json()).read
      )
  );
}
