import { Logo } from "@/components/shared/Logo";
import { InvitationForm } from "@/components/auth/InvitationForm";

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-8 dark:bg-neutral-950">
      <section className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <Logo size="lg" />
        <div className="mb-8 mt-10">
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">Accept invitation</h1>
          <p className="mt-2 text-sm text-neutral-500">Set up your BizPulse account to join this organisation.</p>
        </div>
        <InvitationForm token={token} />
      </section>
    </main>
  );
}
