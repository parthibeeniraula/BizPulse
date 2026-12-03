import { BarChart3, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { BackToHomeLink } from "@/components/shared/BackToHomeLink";

interface AuthShellProps {
  children: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}

export function AuthShell({ children, eyebrow, title, description }: AuthShellProps) {
  return (
    <main className="[&_a]:cursor-pointer [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_input]:cursor-text min-h-screen bg-[#E8EDF5] px-4 py-6 sm:px-8 lg:px-12">
      <BackToHomeLink />
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-3xl border border-[#CBD5E1] bg-[#F7F9FC] shadow-lg shadow-[#172B4D]/5 lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden overflow-hidden bg-[#172B4D] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full border border-white/10" />
          <div className="relative">
            <Logo size="md" className="[&>span]:text-white [&>span>span]:text-[#93C5FD]" />
            <div className="mt-24 max-w-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#93C5FD]">{eyebrow}</p>
              <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight">{title}</h1>
              <p className="mt-5 text-base leading-7 text-blue-100">{description}</p>
              <AuthIllustration />
            </div>
          </div>
          <div className="relative space-y-3 text-sm text-blue-100">
            <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#60A5FA]" /> Clear, actionable business insights</p>
            <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#60A5FA]" /> Secure by design</p>
          </div>
        </aside>
        <section className="flex items-center justify-center bg-[#F7F9FC] p-6 sm:p-10 lg:p-14">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden"><Logo size="md" /></div>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}

export function AuthIllustration() {
  return (
    <div className="relative mt-12 h-44 rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between text-xs text-blue-100">
        <span className="flex items-center gap-2"><BarChart3 className="h-4 w-4" /> Performance overview</span>
        <Sparkles className="h-4 w-4 text-[#93C5FD]" />
      </div>
      <div className="mt-6 flex h-20 items-end gap-2">
        {[35, 52, 44, 68, 58, 84, 76, 96].map((height, index) => (
          <div key={index} className="flex-1 rounded-t bg-gradient-to-t from-[#2563EB] to-[#60A5FA]" style={{ height: `${height}%` }} />
        ))}
      </div>
    </div>
  );
}
