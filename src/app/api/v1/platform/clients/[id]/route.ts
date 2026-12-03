import { NextRequest } from "next/server";
import { z } from "zod";
import { runPlatformApi } from "@/lib/api/responses";
import { platformUserUpdateSchema } from "@/lib/validation/schemas";
import {
  getPlatformClientDetails,
  updatePlatformUserStatus,
} from "@/services/platform/platform-read.service";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  return runPlatformApi(
    "GET /api/v1/platform/clients/[id]",
    "Failed to fetch Client",
    () => getPlatformClientDetails(z.string().cuid().parse(id))
  );
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  return runPlatformApi(
    "PATCH /api/v1/platform/clients/[id]",
    "Failed to update Client status",
    async (actor) => {
      const { status } = platformUserUpdateSchema.parse(await request.json());
      return updatePlatformUserStatus(
        z.string().cuid().parse(id),
        status,
        actor.id,
        true
      );
    }
  );
}
