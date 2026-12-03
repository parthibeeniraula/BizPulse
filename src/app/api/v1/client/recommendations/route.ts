import { runWorkspaceReadApi } from "@/lib/api/responses";
import { listClientRecommendations } from "@/services/client/client-dashboard.service";

export async function GET() {
  return runWorkspaceReadApi(
    "GET /api/v1/client/recommendations",
    "Failed to list recommendations",
    ({ membership }) => listClientRecommendations(membership.organizationId)
  );
}
