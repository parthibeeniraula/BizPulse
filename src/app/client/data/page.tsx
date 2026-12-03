import { connection } from "next/server";
import { ClientDataPage as ClientDataView } from "@/components/client/ClientWorkspacePages";
import { requireClientContext } from "@/lib/auth/session";
import { listClientDatasets } from "@/services/client/client-dashboard.service";

export default async function ClientDataPage() {
  await connection();
  const { membership } = await requireClientContext();
  const datasets = await listClientDatasets(membership.organizationId);
  return <ClientDataView datasets={datasets} />;
}
