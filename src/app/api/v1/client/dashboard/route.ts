import { runWorkspaceReadApi } from "@/lib/api/responses";
import { getClientDashboard } from "@/services/client/client-dashboard.service";

export async function GET() {
  return runWorkspaceReadApi(
    "GET /api/v1/client/dashboard",
    "Failed to fetch client dashboard",
    getClientDashboard
  );
}
