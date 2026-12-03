import { connection } from "next/server";
import { ClientOrganizationPage as ClientOrganizationView } from "@/components/client/ClientWorkspacePages";
import { requireClientContext } from "@/lib/auth/session";
import {
  getClientOrganization,
  listClientOrganizationMembers,
} from "@/services/client/client-dashboard.service";

export default async function ClientOrganizationPage() {
  await connection();
  const context = await requireClientContext();
  const [organization, members] = await Promise.all([
    getClientOrganization(context),
    listClientOrganizationMembers(context.membership.organizationId),
  ]);
  return <ClientOrganizationView organization={organization} members={members} />;
}
