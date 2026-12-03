import { connection } from "next/server";
import { PlatformInvitations } from "@/components/platform/PlatformPages";
import { getPlatformInvitations } from "@/services/platform/platform-read.service";

export default async function PlatformInvitationsPage() {
  await connection();
  const invitations = await getPlatformInvitations();
  const rows = invitations.map((invitation) => ({ ...invitation }));
  return <PlatformInvitations rows={rows} />;
}
