import { NextRequest } from "next/server";
import { z } from "zod";
import { runPlatformApi } from "@/lib/api/responses";
import { platformUserUpdateSchema } from "@/lib/validation/schemas";
import {
  getPlatformUserDetails,
  updatePlatformUserStatus,
} from "@/services/platform/platform-read.service";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  return runPlatformApi(
    "GET /api/v1/platform/users/[id]",
    "Failed to fetch user",
    () => getPlatformUserDetails(z.string().cuid().parse(id))
  );
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  return runPlatformApi(
    "PATCH /api/v1/platform/users/[id]",
    "Failed to update user status",
    async (actor) => {
      const { status } = platformUserUpdateSchema.parse(await request.json());
      return updatePlatformUserStatus(z.string().cuid().parse(id), status, actor.id);
    }
  );
}
