import { redirect } from "next/navigation";
import { connection } from "next/server";
import { PlatformShell } from "@/components/platform/PlatformShell";
import { requireDashboardAccess } from "@/lib/auth/session";

export default async function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  let context: Awaited<ReturnType<typeof requireDashboardAccess>>;
  try {
    context = await requireDashboardAccess("SUPER_ADMIN");
  } catch {
    redirect("/login");
  }

  return (
    <PlatformShell userName={context.user.name} email={context.user.email}>
      {children}
    </PlatformShell>
  );
}
