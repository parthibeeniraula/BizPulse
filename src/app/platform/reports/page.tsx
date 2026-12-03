import { connection } from "next/server";
import { PlatformReports } from "@/components/platform/PlatformPages";
import { getPlatformReports } from "@/services/platform/platform-read.service";

export default async function PlatformReportsPage() {
  await connection();
  const reports = await getPlatformReports();
  return <PlatformReports rows={reports.map((report) => ({ ...report, action: "View" }))} />;
}
