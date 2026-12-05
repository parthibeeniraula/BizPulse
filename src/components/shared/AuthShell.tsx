import { BarChart3, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { BackToHomeLink } from "@/components/shared/BackToHomeLink";

interface AuthShellProps {
  children: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}

const formStyles =
  "[&_input:not([type=checkbox])]:h-12 [&_input:not([type=checkbox])]:rounded-xl [&_input:not([type=checkbox])]:border-transparent [&_input:not([type=checkbox])]:bg-[#F1F5FC] [&_input:not([type=checkbox]):focus]:border-[#2459C9] [&_input:not([type=checkbox]):focus]:bg-white [&_button[type=submit]]:h-12 [&_button[type=submit]]:rounded-full [&_button[type=submit]]:bg-[#2459C9] [&_button[type=submit]]:shadow-lg [&_button[type=submit]]:shadow-[#2459C9]/25 [&_button[type=submit]:hover]:bg-[#1B479F]";

export function AuthShell({ children, eyebrow, title, description }: AuthShellProps) {
  return (
    <main className="[&_a]:cursor-pointer [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_input]:cursor-text grid min-h-screen bg-white lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-[#2E66D8] via-[#1F4AA3] to-[#142F6B] text-white lg:flex lg:items-center lg:justify-center">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative w-full max-w-md px-6 py-12 lg:-ml-10">
          <Logo size="md" className="[&>span]:text-white [&>span>span]:text-[#BFD3FF] [&>div]:bg-white/15" />
          <p className="mt-12 text-sm font-medium text-[#BFD3FF]">{eyebrow}</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight">{title}</h1>
          <p className="mt-4 text-base leading-7 text-[#DCE7FF]">{description}</p>
          <AuthIllustration />
          <div className="mt-8 flex flex-wrap gap-3 text-sm">
            <p className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2"><CheckCircle2 className="h-4 w-4 text-[#BFD3FF]" /> Clear, actionable business insights</p>
            <p className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2"><ShieldCheck className="h-4 w-4 text-[#BFD3FF]" /> Secure by design</p>
          </div>
        </div>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute -right-px top-0 h-full w-28 text-white">
          <path d="M100 0H55C115 28 -5 62 55 100H100Z" fill="currentColor" />
        </svg>
      </aside>
      <section className="flex flex-col px-6 py-6 sm:px-10">
        <div className="flex flex-1 items-center justify-center py-8">
          <div className={`w-full max-w-md ${formStyles}`}>
            <div className="mb-8 lg:hidden"><Logo size="md" /></div>
            {children}
            <div className="mt-6 [&>a]:mb-0 [&>a]:justify-center [&>a]:text-xs [&>a]:font-normal [&>a]:text-[#8A97AD]">
              <BackToHomeLink />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export function AuthIllustration() {
  const line = "M0 92C30 90 45 66 78 70S125 82 155 58S205 30 236 42S290 52 320 14";
  return (
    <div className="mt-10 rounded-3xl bg-white p-5 text-[#17233B] shadow-2xl shadow-[#0B1E4A]/30">
      <div className="flex items-center justify-between text-sm font-medium">
        <span className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-[#2459C9]" /> Performance overview</span>
        <Sparkles className="h-4 w-4 text-[#2459C9]" />
      </div>
      <svg viewBox="0 0 320 110" className="mt-4 w-full" role="img" aria-label="Illustrative performance trend">
        <defs>
          <linearGradient id="auth-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2459C9" stopOpacity="0.25" />
            <stop offset="1" stopColor="#2459C9" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line}V110H0Z`} fill="url(#auth-area)" />
        <path d={line} fill="none" stroke="#2459C9" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}