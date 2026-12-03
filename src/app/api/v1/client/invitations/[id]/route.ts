import { NextRequest } from "next/server";
import { z } from "zod";
import { runClientApi } from "@/lib/api/responses";
import {
  getClientInvitation,
  revokeClientInvitation,
} from "@/services/client/client-dashboard.service";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  return runClientApi(
    "GET /api/v1/client/invitations/[id]",
    "Failed to fetch invitation",
    ({ membership }) =>
      getClientInvitation(membership.organizationId, z.string().cuid().parse(id))
  );
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  return runClientApi(
    "DELETE /api/v1/client/invitations/[id]",
    "Failed to revoke invitation",
    (context) => revokeClientInvitation(context, z.string().cuid().parse(id))
  );
}
