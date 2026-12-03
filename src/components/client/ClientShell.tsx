"use client";

import Link from "next/link";
import { createContext, useContext, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BarChart3,
  BriefcaseBusiness,
  ChevronDown,
  Database,
  FileText,
  Home,
  Menu,
  Network,
  Settings,
  UploadCloud,
  X,
  Zap,
} from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { NotificationMenu } from "@/components/shared/NotificationMenu";
import { LogoutButton } from "@/components/auth/LogoutButton";

export type ClientModal = "upload" | "analysis" | null;
const ClientModalContext = createContext<(modal: Exclude<ClientModal, null>) => void>(() => undefined);
interface ClientWorkspaceDetails {
  userName: string;
  email: string;
  organizationName: string;
}
const ClientWorkspaceContext = createContext<ClientWorkspaceDetails | null>(null);

export function useClientModal() {
  return useContext(ClientModalContext);
}

export function useClientWorkspace() {
  const context = useContext(ClientWorkspaceContext);
  if (!context) {
    throw new Error("Client workspace details are not available.");
  }
  return context;
}

const navigation = [
  ["Home", "/client/dashboard", Home],
  ["Reports", "/client/reports", FileText],
  ["Data", "/client/data", Database],
  ["Analytics", "/client/analytics", BarChart3],
  ["Organization", "/client/organization", Network],
  ["Settings", "/client/settings", Settings],
] as const;

export function ClientShell({
  children,
  userName,
  email,
  organizationName,
  datasets,
}: {
  children: React.ReactNode;
  userName: string;
  email: string;
  organizationName: string;
  datasets: { id: string; name: string }[];
}) {
  const [modal, setModal] = useState<ClientModal>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const preview = searchParams.get("preview");
  const previewSuffix = preview ? `?preview=${encodeURIComponent(preview)}` : "";
  const active = navigation.find(([, href]) => pathname === href)?.[0] ?? "Home";

  return (
    <ClientWorkspaceContext.Provider value={{ userName, email, organizationName }}>
    <div className="[&_a]:cursor-pointer [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_input]:cursor-text [&_select]:cursor-pointer min-h-screen bg-[#EDF1F5] text-[#263445]">
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-[#24364B] px-4 py-5 text-white transition-transform lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2">
          <Logo size="sm" className="[&>span]:text-white [&>span>span]:text-[#93B4D6]" />
          <button type="button" className="cursor-pointer rounded-lg p-2 text-blue-100 hover:bg-white/10 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-10 rounded-xl bg-[#405B78] p-3"><p className="text-[10px] uppercase tracking-[0.14em] text-blue-100">Workspace</p><p className="mt-1 truncate text-sm font-medium">{organizationName}</p></div>
        <nav className="mt-8 flex-1 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
          {navigation.map(([label, href, Icon]) => {
            const destination = href.startsWith("/client/") ? `${href}${previewSuffix}` : href;
            return <Link key={label} href={destination} onClick={() => setMobileOpen(false)} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${active === label ? "bg-[#405B78] font-medium text-white" : "text-blue-100 hover:bg-white/10 hover:text-white"}`}><Icon className="h-4 w-4" />{label}</Link>;
          })}
        </nav>
        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3"><div className="flex items-center gap-2"><Zap className="h-4 w-4 text-[#93B4D6]" /><p className="text-xs text-blue-100">Decision support, made clearer.</p></div></div>
        <div className="mt-4 border-t border-white/10 pt-4 [&_button]:w-full [&_button]:justify-start [&_button]:border-white/15 [&_button]:bg-transparent [&_button]:px-3 [&_button]:text-blue-100 [&_button]:hover:bg-white/10 [&_button]:hover:text-white">
          <LogoutButton label="Logout" />
        </div>
      </aside>
      {mobileOpen && <button className="fixed inset-0 z-20 cursor-pointer bg-[#172B4D]/40 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[#D4DDE6] bg-[#F7F9FC]/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3"><button type="button" className="rounded-lg p-2 text-[#64748B] hover:bg-[#DCE3EB] lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu className="h-5 w-5" /></button><div className="hidden items-center gap-2 text-sm text-[#64748B] sm:flex"><BriefcaseBusiness className="h-4 w-4 text-[#405B78]" />{organizationName}<ChevronDown className="h-3.5 w-3.5" /></div></div>
          <div className="flex items-center gap-3"><NotificationMenu scope="client" /><Link href="/client/settings" aria-label="View your client profile" className="flex items-center gap-2 border-l border-[#D4DDE6] pl-3 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#405B78]"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#405B78] text-xs font-semibold text-white">{userName.slice(0, 1).toUpperCase()}</div><span className="hidden max-w-32 truncate text-sm font-medium text-[#263445] sm:block">{userName}</span></Link></div>
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-8"><ClientModalContext.Provider value={setModal}>{children}</ClientModalContext.Provider></main>
      </div>
      {modal === "upload" && <UploadModal onClose={() => setModal(null)} />}
      {modal === "analysis" && <AnalysisModal datasets={datasets} onClose={() => setModal(null)} />}
    </div>
    </ClientWorkspaceContext.Provider>
  );
}

function ModalFrame({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#172B4D]/40 p-4"><div className="w-full max-w-lg rounded-2xl border border-[#D4DDE6] bg-[#F7F9FC] p-6 shadow-xl sm:p-8"><div className="flex justify-end"><button type="button" onClick={onClose} className="rounded-lg p-2 text-[#64748B] hover:bg-[#DCE3EB]" aria-label="Close dialog"><X className="h-5 w-5" /></button></div>{children}</div></div>;
}

function UploadModal({ onClose }: { onClose: () => void }) {
  return <ModalFrame onClose={onClose}><div className="text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#DCE3EB] text-[#405B78]"><UploadCloud className="h-6 w-6" /></div><h2 className="mt-4 text-xl font-semibold text-[#24364B]">Upload Your Business Data</h2><p className="mt-2 text-sm text-[#64748B]">Add a CSV, XLSX or JSON file to begin building your business context.</p><div className="mt-6 rounded-xl border-2 border-dashed border-[#A9B9C9] bg-[#EDF1F5] p-8"><UploadCloud className="mx-auto h-8 w-8 text-[#647D98]" /><p className="mt-3 text-sm font-medium text-[#263445]">Drop your file here</p><p className="mt-1 text-xs text-[#64748B]">or choose a file from your device</p><button type="button" className="mt-5 rounded-lg bg-[#405B78] px-4 py-2 text-sm font-medium text-white" onClick={() => alert("Dataset upload functionality will be available in a future update.")}>Browse files</button></div><p className="mt-4 text-xs text-[#64748B]">Dataset upload functionality will be available in a future update.</p></div></ModalFrame>;
}

function AnalysisModal({ datasets, onClose }: { datasets: { id: string; name: string }[]; onClose: () => void }) {
  const router = useRouter();
  const types = ["Sales Analysis", "Financial Analysis", "Customer Analysis", "Operational Analysis"];
  const [datasetId, setDatasetId] = useState(datasets[0]?.id ?? "");
  const [analysisType, setAnalysisType] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function createAnalysis() {
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/v1/client/analyses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ datasetId, analysisType }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setError("We couldn't create the analysis. Check your selection and try again.");
        return;
      }
      onClose();
      router.refresh();
    } catch {
      setError("We couldn't reach BizPulse. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalFrame onClose={onClose}>
      <h2 className="text-xl font-semibold text-[#24364B]">Start a New Analysis</h2>
      <p className="mt-2 text-sm text-[#64748B]">Create an analysis record for one of your organization’s datasets.</p>
      {datasets.length === 0 ? (
        <p className="mt-6 rounded-lg bg-[#EDF1F5] p-4 text-sm text-[#64748B]">No datasets are available. Upload storage is not configured yet.</p>
      ) : (
        <>
          <label className="mt-6 block text-sm font-medium text-[#263445]">Dataset</label>
          <select value={datasetId} onChange={(event) => setDatasetId(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-[#D4DDE6] bg-[#EDF1F5] px-3 text-sm">
            {datasets.map((dataset) => <option key={dataset.id} value={dataset.id}>{dataset.name}</option>)}
          </select>
          <p className="mt-5 text-sm font-medium text-[#263445]">Analysis type</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {types.map((type) => (
              <button key={type} type="button" aria-pressed={analysisType === type} onClick={() => setAnalysisType(type)} className={`rounded-lg border p-3 text-left text-sm ${analysisType === type ? "border-[#405B78] bg-[#DCE3EB] text-[#24364B]" : "border-[#D4DDE6] bg-white text-[#405B78] hover:border-[#647D98]"}`}>{type}</button>
            ))}
          </div>
        </>
      )}
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onClose} className="rounded-lg border border-[#A9B9C9] px-4 py-2 text-sm font-medium text-[#405B78]">Cancel</button>
        <button type="button" disabled={!datasets.length || !datasetId || !analysisType || saving} onClick={createAnalysis} className="rounded-lg bg-[#405B78] px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{saving ? "Creating…" : "Create analysis"}</button>
      </div>
    </ModalFrame>
  );
}
