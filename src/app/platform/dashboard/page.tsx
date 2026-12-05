import { redirect } from "next/navigation";
import { connection } from "next/server";
import { PlatformDashboard } from "@/components/platform/PlatformPages";
import { requireSuperAdmin } from "@/lib/auth/session";
import { getPlatformDashboardSummary } from "@/services/platform/platform-read.service";

export default async function PlatformDashboardPage() {
  await connection();
  try {
    await requireSuperAdmin();
  } catch {
    redirect("/login");
  }

  return <PlatformDashboard data={await getPlatformDashboardSummary()} />;
}
