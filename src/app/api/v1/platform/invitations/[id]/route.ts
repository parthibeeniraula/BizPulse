import { z } from "zod";
import { runPlatformApi } from "@/lib/api/responses";
import { getPlatformInvitationDetails } from "@/services/platform/platform-read.service";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  return runPlatformApi(
    "GET /api/v1/platform/invitations/[id]",
    "Failed to fetch invitation",
    () => getPlatformInvitationDetails(z.string().cuid().parse(id))
  );
}
