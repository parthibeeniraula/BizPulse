import type { AuthUser } from "@/lib/auth/session";
import { Logo } from "@/components/shared/Logo";
import { LogoutButton } from "@/components/auth/LogoutButton";
import Link from "next/link";

interface DashboardPlaceholderProps {
  user: AuthUser;
  role: string;
  organizationName?: string;
}

export function DashboardPlaceholder({
  user,
  role,
  organizationName,
}: DashboardPlaceholderProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 dark:bg-neutral-950">
      <section className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <Logo size="md" />
        <div className="mt-10 space-y-3">
          <p className="text-sm font-medium uppercase tracking-wide text-neutral-500">Welcome to BizPulse</p>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Hello, {user.name}
          </h1>
          <dl className="space-y-2 text-sm text-neutral-600 dark:text-neutral-300">
            <div className="flex justify-between gap-4"><dt>Email</dt><dd className="font-medium text-right">{user.email}</dd></div>
            <div className="flex justify-between gap-4"><dt>Role</dt><dd className="font-medium text-right">{role}</dd></div>
            {organizationName && <div className="flex justify-between gap-4"><dt>Organisation</dt><dd className="font-medium text-right">{organizationName}</dd></div>}
          </dl>
        </div>
        <div className="mt-8 flex items-center gap-3">
          <LogoutButton />
          <Link href="/settings/security" className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800">
            Change password
          </Link>
        </div>
      </section>
    </main>
  );
}
