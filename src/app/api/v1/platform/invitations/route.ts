import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformInvitationsPage } from "@/services/platform/platform-read.service";
import { platformInvitationsQuerySchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  return runPlatformApi(
    "GET /api/v1/platform/invitations",
    "Failed to list platform invitations",
    async () => {
      const filters = platformInvitationsQuerySchema.parse(
        Object.fromEntries(new URL(request.url).searchParams)
      );
      return getPlatformInvitationsPage(filters);
    }
  );
}
