import { connection } from "next/server";
import { PlatformActivity } from "@/components/platform/PlatformPages";
import { getPlatformActivity } from "@/services/platform/platform-read.service";

export default async function PlatformAuditLogsPage() {
  await connection();
  const logs = await getPlatformActivity();
  return <PlatformActivity rows={logs} audit />;
}
