import { RegisterForm } from "@/components/auth/RegisterForm";
import { AuthShell } from "@/components/shared/AuthShell";

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Start with clarity"
      title="Make better decisions from day one"
      description="Create your BizPulse client workspace and turn business data into meaningful insights."
    >
      <div className="mb-8">
        <p className="text-sm font-semibold text-[#2563EB]">Get started</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#172033]">Create your BizPulse account</h2>
        <p className="mt-2 text-sm leading-6 text-[#64748B]">Your registration creates a client account and organization.</p>
      </div>
      <RegisterForm />
    </AuthShell>
  );
}
