import { NextRequest } from "next/server";
import { runClientApi } from "@/lib/api/responses";
import { updateOrganizationSchema } from "@/lib/validation/schemas";
import {
  getClientOrganization,
  updateClientOrganization,
} from "@/services/client/client-dashboard.service";

export async function GET() {
  return runClientApi(
    "GET /api/v1/client/profile",
    "Failed to fetch client profile",
    getClientOrganization
  );
}

export async function PATCH(request: NextRequest) {
  return runClientApi(
    "PATCH /api/v1/client/profile",
    "Failed to update client profile",
    async (context) =>
      updateClientOrganization(
        context,
        updateOrganizationSchema.parse(await request.json())
      )
  );
}
