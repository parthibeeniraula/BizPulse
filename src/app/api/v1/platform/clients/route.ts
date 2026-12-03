import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformClientsPage } from "@/services/platform/platform-read.service";
import { platformClientsQuerySchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  return runPlatformApi(
    "GET /api/v1/platform/clients",
    "Failed to list Clients",
    async () => {
      const filters = platformClientsQuerySchema.parse(
        Object.fromEntries(new URL(request.url).searchParams)
      );
      return getPlatformClientsPage(filters);
    }
  );
}
