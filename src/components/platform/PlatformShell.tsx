"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Building2,
  Database,
  FileClock,
  FileText,
  Gauge,
  Mail,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Logo } from "@/components/shared/Logo";
import { NotificationMenu } from "@/components/shared/NotificationMenu";

interface PlatformWorkspaceUser {
  userName: string;
  email: string;
}

const PlatformWorkspaceContext = createContext<PlatformWorkspaceUser | null>(null);
type PlatformAppearance = "Light" | "Dark";

const PlatformAppearanceContext = createContext<((appearance: PlatformAppearance) => void) | null>(null);

export function usePlatformWorkspace() {
  const context = useContext(PlatformWorkspaceContext);
  if (!context) {
    throw new Error("Platform workspace user is not available.");
  }
  return context;
}

export function usePlatformAppearance() {
  const context = useContext(PlatformAppearanceContext);
  if (!context) {
    throw new Error("Platform appearance controls are not available.");
  }
  return context;
}

const navigation = [
  {
    group: "MAIN",
    items: [
      ["Dashboard", "/platform/dashboard", Gauge],
      ["Clients", "/platform/clients", Building2],
      ["Users", "/platform/users", Users],
      ["Invitations", "/platform/invitations", Mail],
    ],
  },
  {
    group: "ANALYTICS",
    items: [
      ["Datasets", "/platform/datasets", Database],
      ["Analyses", "/platform/analyses", BarChart3],
      ["Reports", "/platform/reports", FileText],
    ],
  },
  {
    group: "MONITORING",
    items: [
      ["Activity", "/platform/activity", Activity],
      ["Audit Logs", "/platform/audit-logs", FileClock],
    ],
  },
  {
    group: "SYSTEM",
    items: [["Settings", "/platform/settings", Settings]],
  },
] as const;

export function PlatformShell({
  children,
  userName,
  email,
}: PlatformWorkspaceUser & { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [appearance, setAppearance] = useState<PlatformAppearance>("Light");
  const pathname = usePathname();
  useEffect(() => {
    const preferenceKey = `bizpulse:platform-preferences:${email.toLowerCase()}`;
    const applyPreference = () => setAppearance(readPlatformAppearance(preferenceKey));
    const handleStorage = (event: StorageEvent) => {
      if (event.key === preferenceKey || event.key === null) applyPreference();
    };

    applyPreference();
    window.addEventListener("storage", handleStorage);
    window.addEventListener("bizpulse:platform-preferences", applyPreference);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("bizpulse:platform-preferences", applyPreference);
      delete document.documentElement.dataset.theme;
    };
  }, [email]);
  const isDark = appearance === "Dark";
  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);
  const initials = userName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const activePage =
    navigation.reduce<string | null>(
      (current, section) => current ?? section.items.find(([, href]) => pathname === href)?.[0] ?? null,
      null,
    ) ?? "Platform";

  return (
    <PlatformWorkspaceContext.Provider value={{ userName, email }}>
      <PlatformAppearanceContext.Provider value={setAppearance}>
      <div data-theme={isDark ? "dark" : "light"}>
      <div className="min-h-screen bg-[#EDF1F5] text-[#263445] [&_a]:cursor-pointer [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_input]:cursor-text [&_select]:cursor-pointer">
        <aside
          className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-[#24364B] px-4 py-5 text-white transition-transform lg:translate-x-0 ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-2">
            <Logo size="sm" className="[&>span]:text-white [&>span>span]:text-[#93B4D6]" />
            <button type="button" className="rounded-lg p-2 text-blue-100 hover:bg-white/10 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-7 rounded-xl bg-[#405B78] p-3">
            <p className="text-[10px] uppercase tracking-[0.14em] text-blue-100">Platform workspace</p>
            <p className="mt-1 truncate text-sm font-medium">BizPulse Platform</p>
          </div>

          <nav className="mt-7 flex-1 space-y-6 overflow-y-auto" aria-label="Platform navigation">
            {navigation.map((section) => (
              <div key={section.group}>
                <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.14em] text-blue-200/70">{section.group}</p>
                <div className="space-y-1">
                  {section.items.map(([label, href, Icon]) => {
                    const active = pathname === href;
                    return (
                      <Link
                        key={label}
                        href={href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                          active ? "bg-[#405B78] font-medium text-white" : "text-blue-100 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="border-t border-white/10 pt-4 [&_button]:w-full [&_button]:justify-start [&_button]:border-white/15 [&_button]:bg-transparent [&_button]:px-3 [&_button]:text-blue-100 [&_button]:hover:bg-white/10 [&_button]:hover:text-white">
            <LogoutButton label="Logout" />
          </div>
        </aside>

        {mobileOpen && (
          <button type="button" className="fixed inset-0 z-20 bg-[#172B4D]/40 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />
        )}

        <div className="min-h-screen lg:pl-64">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[#D4DDE6] bg-[#F7F9FC]/95 px-4 backdrop-blur sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" className="rounded-lg p-2 text-[#64748B] hover:bg-[#DCE3EB] lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#24364B]">{activePage}</p>
                <p className="hidden text-xs text-[#64748B] sm:block">BizPulse platform administration</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <NotificationMenu scope="platform" />
              <Link href="/platform/settings" aria-label="View your admin profile" className="flex items-center gap-2 border-l border-[#D4DDE6] pl-3 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#405B78]">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#405B78] text-xs font-semibold text-white" aria-label={`Signed in as ${userName}`}>
                  {initials}
                </div>
                <div className="hidden max-w-40 sm:block">
                  <p className="truncate text-sm font-medium text-[#263445]">{userName}</p>
                  <p className="truncate text-xs text-[#64748B]">{email}</p>
                </div>
              </Link>
            </div>
          </header>
          <main className="mx-auto max-w-[1600px] p-4 sm:p-8">{children}</main>
        </div>
      </div>
      </div>
      </PlatformAppearanceContext.Provider>
    </PlatformWorkspaceContext.Provider>
  );
}

function readPlatformAppearance(preferenceKey: string): PlatformAppearance {
  let appearance: unknown = "Light";
  try {
    const savedPreferences = localStorage.getItem(preferenceKey);
    if (savedPreferences) {
      const parsed: unknown = JSON.parse(savedPreferences);
      if (typeof parsed !== "object" || parsed === null || !("appearance" in parsed)) {
        throw new Error("Saved platform appearance preference is invalid.");
      }
      appearance = parsed.appearance;
    }
  } catch (error) {
    console.error("Could not load the saved platform appearance preference.", error);
  }
  return isPlatformAppearance(appearance) ? appearance : "Light";
}

function isPlatformAppearance(value: unknown): value is PlatformAppearance {
  return value === "Light" || value === "Dark";
}
