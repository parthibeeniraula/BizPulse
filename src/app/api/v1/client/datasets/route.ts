import { runWorkspaceReadApi } from "@/lib/api/responses";
import { getClientDatasetsPage } from "@/services/client/client-dashboard.service";
import { clientDatasetQuerySchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  return runWorkspaceReadApi(
    "GET /api/v1/client/datasets",
    "Failed to list datasets",
    ({ membership }) =>
      getClientDatasetsPage(
        membership.organizationId,
        clientDatasetQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams))
      )
  );
}
