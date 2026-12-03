"use client";

import Link from "next/link";
import { useState } from "react";
import { BarChart3, FileText, Settings, ShieldCheck, UserRound, Users } from "lucide-react";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";
import { useAnalystWorkspace } from "@/components/analyst/AnalystShell";

export function AnalystDashboard() {
  return (
    <div className="space-y-8">
      <PageHeading title="Analyst Dashboard" description="Your analysis workspace and assigned work." />
      <PreviewNotice />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard title="Assigned Analyses" value="—" icon={BarChart3} />
        <MetricCard title="Completed" value="—" icon={FileText} />
        <MetricCard title="Needs Review" value="—" icon={ShieldCheck} />
      </section>
      <Panel title="Recent Analyses" icon={BarChart3}>
        <EmptyState text="No analyst analysis records are connected yet. This workspace is UI-only." />
        <Link href="/analyst/analyses" className="mt-5 inline-flex items-center text-sm font-semibold text-[#405B78] hover:text-[#24364B]">Open analyses <span aria-hidden="true" className="ml-2">→</span></Link>
      </Panel>
    </div>
  );
}

export function AnalystAnalyses() {
  return <WorkspaceEmptyPage title="Analyses" description="Assigned analysis monitoring will be available when analyst workflows are implemented." icon={BarChart3} />;
}

export function AnalystReports() {
  return <WorkspaceEmptyPage title="Reports" description="Analyst report access will be connected when report workflows are implemented." icon={FileText} />;
}

export function AnalystProfile() {
  const { userName, email, organizationName } = useAnalystWorkspace();
  return (
    <div className="space-y-8">
      <PageHeading title="Profile" description="Your account details for the analyst workspace." />
      <Panel title="Profile information" icon={UserRound}>
        <Info label="Full Name" value={userName} />
        <Info label="Email" value={email} />
        <Info label="Role" value="ANALYST" />
        <Info label="Organization" value={organizationName} />
      </Panel>
    </div>
  );
}

export function AnalystSettings() {
  const [appearance, setAppearance] = useState("System");
  const [language, setLanguage] = useState("English");
  return (
    <div className="space-y-8">
      <PageHeading title="Settings" description="Manage account security and UI preferences." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Security" icon={ShieldCheck}>
          <p className="mb-5 text-sm text-[#64748B]">Change your account password using the existing security flow.</p>
          <ChangePasswordForm />
        </Panel>
        <Panel title="Preferences" icon={Settings}>
          <Preference label="Appearance" value={appearance} options={["System", "Light", "Dark"]} onChange={setAppearance} />
          <Preference label="Language" value={language} options={["English", "Nepali"]} onChange={setLanguage} />
          <p className="mt-4 text-xs text-[#64748B]">Preferences are preview-only and are not saved.</p>
        </Panel>
      </div>
    </div>
  );
}

function WorkspaceEmptyPage({ title, description, icon: Icon }: { title: string; description: string; icon: typeof Users }) {
  return <div className="space-y-8"><PageHeading title={title} description={description} /><PreviewNotice /><Panel title={title} icon={Icon}><EmptyState text="No records are connected to the analyst UI yet." /></Panel></div>;
}

function PageHeading({ title, description }: { title: string; description: string }) {
  return <div className="border-b border-[#D4DDE6] pb-7"><p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#647D98]">Analyst workspace</p><h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#24364B] sm:text-4xl">{title}</h1><p className="mt-2 text-sm leading-6 text-[#64748B]">{description}</p></div>;
}

function PreviewNotice() {
  return <div className="rounded-lg border border-[#D4DDE6] bg-[#DCE3EB] px-4 py-3 text-xs leading-5 text-[#405B78]">Analyst workspace preview only. No analyst workflow or sample production data is connected.</div>;
}

function MetricCard({ title, value, icon: Icon }: { title: string; value: string; icon: typeof Users }) {
  return <div className="rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-5 shadow-sm"><div className="flex items-center justify-between text-sm text-[#64748B]"><span>{title}</span><Icon className="h-5 w-5 text-[#405B78]" /></div><p className="mt-4 text-2xl font-semibold text-[#24364B]">{value}</p><p className="mt-1 text-xs text-[#64748B]">Not connected</p></div>;
}

function Panel({ title, icon: Icon, children }: { title: string; icon: typeof Users; children: React.ReactNode }) {
  return <section className="rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-5 shadow-sm sm:p-6"><div className="mb-5 flex items-center gap-2"><Icon className="h-5 w-5 text-[#405B78]" /><h2 className="font-semibold text-[#24364B]">{title}</h2></div>{children}</section>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="rounded-lg border border-dashed border-[#A9B9C9] bg-white px-4 py-8 text-center text-sm text-[#64748B]">{text}</div>;
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="border-b border-[#D4DDE6] py-3 first:pt-0 last:border-b-0"><p className="text-xs text-[#64748B]">{label}</p><p className="mt-1 break-words text-sm font-medium text-[#263445]">{value}</p></div>;
}

function Preference({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="mt-4 block text-sm font-medium text-[#263445] first:mt-0">{label}<select value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-[#D4DDE6] bg-white px-3 text-sm font-normal text-[#405B78]">{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
}
