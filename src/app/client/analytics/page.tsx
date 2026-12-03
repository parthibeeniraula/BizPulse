import { connection } from "next/server";
import { ClientAnalyticsPage as ClientAnalyticsView } from "@/components/client/ClientWorkspacePages";
import { requireClientContext } from "@/lib/auth/session";
import { listClientAnalyses } from "@/services/client/client-dashboard.service";

export default async function ClientAnalyticsPage() {
  await connection();
  const { membership } = await requireClientContext();
  const analyses = await listClientAnalyses(membership.organizationId);
  return <ClientAnalyticsView analyses={analyses} />;
}
