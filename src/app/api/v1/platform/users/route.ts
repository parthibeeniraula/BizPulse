import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformUsersPage } from "@/services/platform/platform-read.service";
import { platformUsersQuerySchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  return runPlatformApi(
    "GET /api/v1/platform/users",
    "Failed to list platform users",
    async () => {
      const filters = platformUsersQuerySchema.parse(
        Object.fromEntries(new URL(request.url).searchParams)
      );
      return getPlatformUsersPage(filters);
    }
  );
}
