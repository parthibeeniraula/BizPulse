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
        <p className="font-[family-name:var(--mono)] text-sm text-[#2459C9]">Get started</p>
        <h2 className="mt-2 font-[family-name:var(--mono)] text-2xl font-semibold tracking-tighter text-[#17233B]">Create your BizPulse account</h2>
        <p className="mt-2 text-sm leading-6 text-[#526079]">Your registration creates a client account and organization.</p>
      </div>
      <RegisterForm />
    </AuthShell>
  );
}