import { z } from "zod";
import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformAnalysisDetails } from "@/services/platform/platform-read.service";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  return runPlatformApi(
    "GET /api/v1/platform/analyses/[id]",
    "Failed to fetch analysis",
    () => getPlatformAnalysisDetails(z.string().cuid().parse(id))
  );
}
