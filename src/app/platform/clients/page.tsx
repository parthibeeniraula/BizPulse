import { connection } from "next/server";
import { PlatformClients } from "@/components/platform/PlatformPages";
import { getPlatformClients } from "@/services/platform/platform-read.service";

export default async function PlatformClientsPage() {
  await connection();
  const clients = await getPlatformClients();
  const rows = clients.map((client) => ({
    id: client.id,
    name: client.name,
    email: client.email,
    workspace: client.workspace?.name ?? "Pending workspace",
    members: String(client.workspace?.members ?? 0),
    datasets: String(client.workspace?.datasets ?? 0),
    status: client.status,
    createdAt: client.createdAt.toLocaleDateString(),
    action: "View",
  }));
  return <PlatformClients rows={rows} />;
}
