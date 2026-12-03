import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformDashboardSummary } from "@/services/platform/platform-read.service";

export async function GET() {
  return runPlatformApi(
    "GET /api/v1/platform/dashboard",
    "Failed to fetch platform dashboard",
    getPlatformDashboardSummary
  );
}
