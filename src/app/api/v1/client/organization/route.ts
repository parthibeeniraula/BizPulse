import { NextRequest } from "next/server";
import { runClientApi } from "@/lib/api/responses";
import { updateOrganizationSchema } from "@/lib/validation/schemas";
import {
  getClientOrganization,
  updateClientOrganization,
} from "@/services/client/client-dashboard.service";

export async function GET() {
  return runClientApi(
    "GET /api/v1/client/organization",
    "Failed to fetch organization",
    getClientOrganization
  );
}

export async function PATCH(request: NextRequest) {
  return runClientApi(
    "PATCH /api/v1/client/organization",
    "Failed to update organization",
    async (context) => {
      const parsed = updateOrganizationSchema.parse(await request.json());
      return updateClientOrganization(context, parsed);
    }
  );
}
