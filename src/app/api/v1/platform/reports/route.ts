import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformReports } from "@/services/platform/platform-read.service";

export async function GET() {
  return runPlatformApi(
    "GET /api/v1/platform/reports",
    "Failed to list platform reports",
    getPlatformReports
  );
}
