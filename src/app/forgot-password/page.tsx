import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { AuthShell } from "@/components/shared/AuthShell";

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Get back to your workspace"
      description="We’ll help you securely reset your password and get back to the decisions that matter."
    >
      <div className="mb-8">
        <p className="text-sm font-semibold text-[#2563EB]">Password recovery</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#172033]">Forgot your password?</h2>
        <p className="mt-2 text-sm leading-6 text-[#64748B]">Enter your registered email and we’ll send reset instructions.</p>
      </div>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
