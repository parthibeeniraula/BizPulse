import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ClientShell } from "@/components/client/ClientShell";
import { requireClientContext } from "@/lib/auth/session";
import { listClientDatasets } from "@/services/client/client-dashboard.service";

export default async function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  let context: Awaited<ReturnType<typeof requireClientContext>>;
  try {
    context = await requireClientContext();
  } catch {
    redirect("/login");
  }
  const datasets = await listClientDatasets(context.membership.organizationId);

  return (
    <ClientShell
      userName={context.user.name}
      email={context.user.email}
      organizationName={context.membership.organization.name}
      datasets={datasets.map(({ id, name }) => ({ id, name }))}
    >
      {children}
    </ClientShell>
  );
}
