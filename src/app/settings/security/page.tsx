import { redirect } from "next/navigation";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";
import { requireAuthentication } from "@/lib/auth/session";
import { AuthShell } from "@/components/shared/AuthShell";

export default async function SecuritySettingsPage() {
  try {
    await requireAuthentication();
  } catch {
    redirect("/login");
  }

  return (
    <AuthShell
      eyebrow="Account security"
      title="Keep your workspace protected"
      description="Update your password regularly to keep your business intelligence workspace secure."
    >
      <div className="mb-8">
        <p className="text-sm font-semibold text-[#2563EB]">Security settings</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#172033]">Change your password</h1>
        <p className="mt-2 text-sm leading-6 text-[#64748B]">Use a unique password with at least 8 characters.</p>
      </div>
      <ChangePasswordForm />
    </AuthShell>
  );
}
