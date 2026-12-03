import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformAuditLogs } from "@/services/platform/platform-read.service";
import { platformAuditQuerySchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  return runPlatformApi(
    "GET /api/v1/platform/audit-logs",
    "Failed to list audit logs",
    async () => {
      const filters = platformAuditQuerySchema.parse(
        Object.fromEntries(new URL(request.url).searchParams)
      );
      return getPlatformAuditLogs(filters);
    }
  );
}
