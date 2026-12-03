import { LoginForm } from "@/components/auth/LoginForm";
import { AuthShell } from "@/components/shared/AuthShell";

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Business analytics"
      title="Welcome back"
      description="Sign in to access your business intelligence workspace and keep your next decision moving."
    >
      <div className="mb-8">
        <p className="text-sm font-semibold text-[#2563EB]">Welcome back</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#172033]">Sign in to BizPulse</h2>
        <p className="mt-2 text-sm leading-6 text-[#64748B]">Use your account details to continue.</p>
      </div>
      <LoginForm />
    </AuthShell>
  );
}
