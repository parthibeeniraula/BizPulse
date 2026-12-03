import { z } from "zod";
import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformDatasetDetails } from "@/services/platform/platform-read.service";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  return runPlatformApi(
    "GET /api/v1/platform/datasets/[id]",
    "Failed to fetch dataset",
    () => getPlatformDatasetDetails(z.string().cuid().parse(id))
  );
}
