"use client";

import Link from "next/link";
import { createContext, useContext, useState } from "react";
import { usePathname } from "next/navigation";
import { BarChart3, FileText, Home, Menu, Settings, UserRound, X } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Logo } from "@/components/shared/Logo";

interface AnalystWorkspaceUser {
  userName: string;
  email: string;
  organizationName: string;
}

const AnalystWorkspaceContext = createContext<AnalystWorkspaceUser | null>(null);

export function useAnalystWorkspace() {
  const context = useContext(AnalystWorkspaceContext);
  if (!context) {
    throw new Error("Analyst workspace user is not available.");
  }
  return context;
}

const navigation = [
  ["Dashboard", "/analyst/dashboard", Home],
  ["Analyses", "/analyst/analyses", BarChart3],
  ["Reports", "/analyst/reports", FileText],
  ["Profile", "/analyst/profile", UserRound],
  ["Settings", "/analyst/settings", Settings],
] as const;

export function AnalystShell({
  children,
  userName,
  email,
  organizationName,
}: AnalystWorkspaceUser & { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const initials = userName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <AnalystWorkspaceContext.Provider value={{ userName, email, organizationName }}>
      <div className="min-h-screen bg-[#EDF1F5] text-[#263445] [&_a]:cursor-pointer [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_input]:cursor-text [&_select]:cursor-pointer">
        <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-[#24364B] px-4 py-5 text-white transition-transform lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center justify-between px-2">
            <Logo size="sm" className="[&>span]:text-white [&>span>span]:text-[#93B4D6]" />
            <button type="button" className="rounded-lg p-2 text-blue-100 hover:bg-white/10 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X className="h-5 w-5" /></button>
          </div>
          <div className="mt-9 rounded-xl bg-[#405B78] p-3">
            <p className="text-[10px] uppercase tracking-[0.14em] text-blue-100">Analyst workspace</p>
            <p className="mt-1 truncate text-sm font-medium">{organizationName}</p>
          </div>
          <nav className="mt-7 flex-1 space-y-1" aria-label="Analyst navigation">
            {navigation.map(([label, href, Icon]) => {
              const active = pathname === href;
              return <Link key={label} href={href} onClick={() => setMobileOpen(false)} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${active ? "bg-[#405B78] font-medium text-white" : "text-blue-100 hover:bg-white/10 hover:text-white"}`}><Icon className="h-4 w-4" />{label}</Link>;
            })}
          </nav>
          <div className="border-t border-white/10 pt-4 [&_button]:w-full [&_button]:justify-start [&_button]:border-white/15 [&_button]:bg-transparent [&_button]:px-3 [&_button]:text-blue-100 [&_button]:hover:bg-white/10 [&_button]:hover:text-white"><LogoutButton label="Logout" /></div>
        </aside>
        {mobileOpen && <button type="button" className="fixed inset-0 z-20 bg-[#172B4D]/40 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />}
        <div className="min-h-screen lg:pl-64">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[#D4DDE6] bg-[#F7F9FC]/95 px-4 backdrop-blur sm:px-8">
            <div className="flex items-center gap-3"><button type="button" className="rounded-lg p-2 text-[#64748B] hover:bg-[#DCE3EB] lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu className="h-5 w-5" /></button><span className="hidden text-sm text-[#64748B] sm:block">{organizationName}</span></div>
            <div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#405B78] text-xs font-semibold text-white" aria-label={`Signed in as ${userName}`}>{initials}</div><span className="hidden max-w-40 truncate text-sm font-medium sm:block">{userName}</span></div>
          </header>
          <main className="mx-auto max-w-[1500px] p-4 sm:p-8">{children}</main>
        </div>
      </div>
    </AnalystWorkspaceContext.Provider>
  );
}
