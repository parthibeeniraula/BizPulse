import { z } from "zod";
import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformReportDetails } from "@/services/platform/platform-read.service";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  return runPlatformApi(
    "GET /api/v1/platform/reports/[id]",
    "Failed to fetch report",
    () => getPlatformReportDetails(z.string().cuid().parse(id))
  );
}
