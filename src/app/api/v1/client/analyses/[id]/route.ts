import { z } from "zod";
import { runWorkspaceReadApi } from "@/lib/api/responses";
import { getClientAnalysis } from "@/services/client/client-dashboard.service";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  return runWorkspaceReadApi(
    "GET /api/v1/client/analyses/[id]",
    "Failed to fetch analysis",
    ({ membership }) =>
      getClientAnalysis(membership.organizationId, z.string().cuid().parse(id))
  );
}
