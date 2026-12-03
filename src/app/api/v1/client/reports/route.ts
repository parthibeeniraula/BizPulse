import { runWorkspaceReadApi } from "@/lib/api/responses";
import { getClientReportsPage } from "@/services/client/client-dashboard.service";
import { clientReportQuerySchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  return runWorkspaceReadApi(
    "GET /api/v1/client/reports",
    "Failed to list reports",
    ({ membership }) =>
      getClientReportsPage(
        membership.organizationId,
        clientReportQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams))
      )
  );
}
