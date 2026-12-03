import { runClientApi } from "@/lib/api/responses";
import { listClientOrganizationMembers } from "@/services/client/client-dashboard.service";

export async function GET() {
  return runClientApi(
    "GET /api/v1/client/organization/members",
    "Failed to list organization members",
    ({ membership }) =>
      listClientOrganizationMembers(membership.organizationId)
  );
}
