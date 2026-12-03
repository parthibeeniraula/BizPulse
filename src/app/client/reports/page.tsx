import { connection } from "next/server";
import { ClientReportsPage as ClientReportsView } from "@/components/client/ClientWorkspacePages";
import { requireClientContext } from "@/lib/auth/session";
import { listClientReports } from "@/services/client/client-dashboard.service";

export default async function ClientReportsPage() {
  await connection();
  const { membership } = await requireClientContext();
  const reports = await listClientReports(membership.organizationId);
  return <ClientReportsView reports={reports} />;
}
