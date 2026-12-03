import { NextRequest } from "next/server";
import { runClientApi, runWorkspaceReadApi } from "@/lib/api/responses";
import { clientAnalysisSchema } from "@/lib/validation/schemas";
import {
  createClientAnalysis,
  getClientAnalysesPage,
} from "@/services/client/client-dashboard.service";
import { clientAnalysisQuerySchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  return runWorkspaceReadApi(
    "GET /api/v1/client/analyses",
    "Failed to list analyses",
    ({ membership }) =>
      getClientAnalysesPage(
        membership.organizationId,
        clientAnalysisQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams))
      )
  );
}

export async function POST(request: NextRequest) {
  return runClientApi(
    "POST /api/v1/client/analyses",
    "Failed to create analysis",
    async (context) => {
      const parsed = clientAnalysisSchema.parse(await request.json());
      return createClientAnalysis(context, parsed);
    }
  );
}
