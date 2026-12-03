import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformDatasets } from "@/services/platform/platform-read.service";

export async function GET() {
  return runPlatformApi(
    "GET /api/v1/platform/datasets",
    "Failed to list platform datasets",
    getPlatformDatasets
  );
}
