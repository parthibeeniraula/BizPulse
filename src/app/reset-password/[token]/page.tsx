import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { AuthShell } from "@/components/shared/AuthShell";

export default async function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <AuthShell
      eyebrow="Secure access"
      title="A fresh start for your account"
      description="Choose a strong new password and return to your secure BizPulse workspace."
    >
      <div className="mb-8">
        <p className="text-sm font-semibold text-[#2563EB]">Password reset</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#172033]">Create a new password</h2>
        <p className="mt-2 text-sm leading-6 text-[#64748B]">Use at least 8 characters to protect your account.</p>
      </div>
      <ResetPasswordForm token={token} />
    </AuthShell>
  );
}
