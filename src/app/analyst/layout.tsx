import { redirect } from "next/navigation";
import { AnalystShell } from "@/components/analyst/AnalystShell";
import { requireDashboardAccess } from "@/lib/auth/session";

export default async function AnalystLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let context: Awaited<ReturnType<typeof requireDashboardAccess>>;
  try {
    context = await requireDashboardAccess("NONE", "ANALYST");
  } catch {
    redirect("/login");
  }
  return (
    <AnalystShell
      userName={context.user.name}
      email={context.user.email}
      organizationName={context.organizationName ?? "My organization"}
    >
      {children}
    </AnalystShell>
  );
}
