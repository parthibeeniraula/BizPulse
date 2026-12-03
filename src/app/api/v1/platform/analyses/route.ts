import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformAnalyses } from "@/services/platform/platform-read.service";

export async function GET() {
  return runPlatformApi(
    "GET /api/v1/platform/analyses",
    "Failed to list platform analyses",
    getPlatformAnalyses
  );
}
