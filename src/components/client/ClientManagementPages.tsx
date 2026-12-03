"use client";

import { useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  Filter,
  Pencil,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  UploadCloud,
  Users,
} from "lucide-react";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { useClientModal, useClientWorkspace, type ClientModal } from "@/components/client/ClientShell";
import { ProfileEditor } from "@/components/shared/ProfileEditor";

type OpenModal = (modal: Exclude<ClientModal, null>) => void;

const datasets = [
  ["Sales Data 2026", "CSV", "Oct 24, 2026", "2.4 MB", "12,480", "Ready"],
  ["Monthly Expenses", "XLSX", "Oct 18, 2026", "1.8 MB", "3,264", "Ready"],
  ["Customer Records", "JSON", "Oct 10, 2026", "890 KB", "1,284", "Ready"],
  ["Product Performance", "CSV", "Oct 04, 2026", "1.2 MB", "6,840", "Processing"],
];

export function DataPage({ returning }: { returning: boolean }) {
  const openModal = useClientModal();
  return returning ? <ReturningData openModal={openModal} /> : <NewData openModal={openModal} />;
}

function NewData({ openModal }: { openModal: OpenModal }) {
  return <PageFrame eyebrow="Workspace" title="Business Data" description="Manage and upload your business datasets."><EmptyUpload title="Bring your business data into BizPulse" description="Upload a dataset to begin exploring performance, trends and recommendations." onUpload={() => openModal("upload")} /><p className="text-center text-sm text-[#64748B]">No datasets uploaded yet.</p></PageFrame>;
}

function ReturningData({ openModal }: { openModal: OpenModal }) {
  return <PageFrame eyebrow="Workspace" title="Your Datasets" description="Manage the business data used across your analyses." action={<button type="button" onClick={() => openModal("upload")} className="rounded-lg bg-[#405B78] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#24364B]">Upload new data</button>}><div className="flex flex-col gap-3 sm:flex-row"><input className="h-11 flex-1 rounded-lg border border-[#D4DDE6] bg-[#F7F9FC] px-3 text-sm outline-none focus:border-[#647D98]" placeholder="Search datasets" /><button type="button" className="flex h-11 items-center justify-center gap-2 rounded-lg border border-[#D4DDE6] bg-[#F7F9FC] px-4 text-sm text-[#405B78]"><Filter className="h-4 w-4" /> All formats</button></div><DemoNotice /><div className="overflow-x-auto rounded-xl border border-[#D4DDE6] bg-[#F7F9FC]"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-[#EDF1F5] text-xs text-[#64748B]"><tr>{["Dataset name", "Format", "Upload date", "File size", "Records", "Status", "Actions"].map((item) => <th key={item} className="px-5 py-3 font-medium">{item}</th>)}</tr></thead><tbody className="divide-y divide-[#D4DDE6]">{datasets.map(([name, format, date, size, records, status]) => <tr key={name}><td className="px-5 py-4 font-medium text-[#263445]">{name}</td><td className="px-5 py-4 text-[#64748B]">{format}</td><td className="px-5 py-4 text-[#64748B]">{date}</td><td className="px-5 py-4 text-[#64748B]">{size}</td><td className="px-5 py-4 text-[#64748B]">{records}</td><td className="px-5 py-4"><Status value={status} /></td><td className="px-5 py-4"><button type="button" className="font-medium text-[#405B78] hover:text-[#24364B]" onClick={() => alert("Dataset details will be available in a future update.")}>View details</button></td></tr>)}</tbody></table></div></PageFrame>;
}

export function AnalyticsPage({ returning }: { returning: boolean }) {
  const openModal = useClientModal();
  if (!returning) return <PageFrame eyebrow="Workspace" title="Business Analytics" description="BizPulse turns uploaded business data into clear performance context."><div className="rounded-2xl border border-[#D4DDE6] bg-[#F7F9FC] p-8 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE3EB] text-[#405B78]"><BarChart3 className="h-7 w-7" /></div><h2 className="mt-5 text-xl font-semibold text-[#24364B]">Your analytics will appear here</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#64748B]">Upload a dataset and generate your first report to unlock analytics, trends and business insights.</p><div className="mt-5 flex flex-wrap justify-center gap-3"><button type="button" onClick={() => openModal("upload")} className="rounded-lg bg-[#405B78] px-4 py-2.5 text-sm font-medium text-white">Upload dataset</button><button type="button" onClick={() => openModal("analysis")} className="rounded-lg border border-[#A9B9C9] px-4 py-2.5 text-sm font-medium text-[#405B78]">Create analysis</button></div></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{["Revenue Analysis", "Expense Analysis", "Customer Analysis", "Profitability Analysis", "Business Performance"].map((item) => <div key={item} className="rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-5"><BarChart3 className="h-5 w-5 text-[#647D98]" /><h3 className="mt-4 text-sm font-semibold text-[#263445]">{item}</h3><p className="mt-2 text-xs leading-5 text-[#64748B]">Available after your first analysis.</p></div>)}</div></PageFrame>;
  return <ReturningAnalytics />;
}

function ReturningAnalytics() {
  const cards = [["Total Revenue", "NPR 12.4M", TrendingUp], ["Total Expenses", "NPR 8.1M", FileSpreadsheet], ["Net Profit", "NPR 4.3M", BarChart3], ["Total Customers", "1,284", Users]] as const;
  return <PageFrame eyebrow="Workspace" title="Business Analytics" description="Explore trends and patterns across your business activity." action={<div className="flex gap-2"><select className="h-10 rounded-lg border border-[#D4DDE6] bg-[#F7F9FC] px-3 text-sm text-[#405B78]"><option>Last 12 months</option><option>Last 30 days</option></select><button type="button" className="flex h-10 items-center gap-2 rounded-lg border border-[#D4DDE6] bg-[#F7F9FC] px-3 text-sm text-[#405B78]"><SlidersHorizontal className="h-4 w-4" /> Filters</button></div>}><DemoNotice /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value, Icon]) => <div key={label} className="rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-5"><Icon className="h-5 w-5 text-[#405B78]" /><p className="mt-5 text-sm text-[#64748B]">{label}</p><p className="mt-1 text-2xl font-semibold text-[#24364B]">{value}</p></div>)}</div><div className="grid gap-6 lg:grid-cols-2">{["Revenue Trends", "Expense Trends", "Profitability Analysis", "Customer Growth", "Sales Performance", "Product Performance"].map((title) => <ChartPanel key={title} title={title} />)}</div></PageFrame>;
}

export function OrganizationPage({ returning }: { returning: boolean }) {
  const { organizationName } = useClientWorkspace();
  const [editing, setEditing] = useState(false);
  return <PageFrame eyebrow="Workspace" title={returning ? "Organization Overview" : "Organization Profile"} description="Manage the business information connected to your BizPulse workspace." action={<button type="button" onClick={() => setEditing(true)} className="flex items-center gap-2 rounded-lg bg-[#405B78] px-4 py-2.5 text-sm font-medium text-white"><Pencil className="h-4 w-4" /> Edit organization</button>}><div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]"><div className="space-y-6"><InfoPanel title="Organization Profile"><Info label="Organization name" value={organizationName} /><Info label="Business type" value="Not provided" /><Info label="Industry" value="Not provided" /><Info label="Description" value="Add a description to help your team understand this organization." /></InfoPanel>{returning && <InfoPanel title="Business Information"><Info label="Contact email" value="Not provided" /><Info label="Contact number" value="Not provided" /><Info label="Created" value="Not available" /></InfoPanel>}</div><div className="space-y-6"><InfoPanel title="Profile completion"><div className="flex items-center justify-between text-sm"><span className="text-[#64748B]">Basic profile</span><span className="font-semibold text-[#405B78]">25%</span></div><div className="mt-3 h-2 rounded-full bg-[#DCE3EB]"><div className="h-2 w-1/4 rounded-full bg-[#405B78]" /></div><p className="mt-3 text-xs leading-5 text-[#64748B]">Add business details to complete your organization profile.</p></InfoPanel><InfoPanel title={returning ? "Organization Activity" : "Account Information"}><p className="text-sm leading-6 text-[#64748B]">Activity and account details will appear here as your organization uses BizPulse.</p></InfoPanel></div></div>{editing && <EditOrganization onClose={() => setEditing(false)} organizationName={organizationName} />}</PageFrame>;
}

export function ClientSettingsPage() {
  const { userName, email, organizationName } = useClientWorkspace();
  return <PageFrame eyebrow="Workspace" title="Settings" description="Manage your profile, workspace notifications and account security."><div className="grid gap-6 lg:grid-cols-2"><ProfileEditor name={userName} email={email} role="CLIENT" /><InfoPanel title="Organization preferences"><Info label="Organization" value={organizationName} /><p className="mt-4 text-sm text-[#64748B]">Organization details are managed from the Organization page.</p></InfoPanel><InfoPanel title="Notifications"><p className="text-sm leading-6 text-[#64748B]">In-app notifications are addressed to your account and active workspace. Use the notification bell to review or mark them as read.</p></InfoPanel><InfoPanel title="Security"><div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-[#405B78]" /><p className="text-sm leading-6 text-[#64748B]">Update your password and keep your workspace protected.</p></div><div className="mt-5"><ChangePasswordForm /></div></InfoPanel><InfoPanel title="Account"><p className="text-sm text-[#64748B]">Signed in as {email}.</p><div className="mt-5"><LogoutButton /></div></InfoPanel></div></PageFrame>;
}

function PageFrame({ eyebrow, title, description, action, children }: { eyebrow: string; title: string; description: string; action?: React.ReactNode; children: React.ReactNode }) { return <div className="space-y-8"><div className="flex flex-col gap-5 border-b border-[#D4DDE6] pb-8 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#647D98]">{eyebrow}</p><h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#24364B]">{title}</h1><p className="mt-2 max-w-2xl text-sm text-[#64748B]">{description}</p></div>{action}</div>{children}</div>; }
function EmptyUpload({ title, description, onUpload }: { title: string; description: string; onUpload: () => void }) { return <div className="rounded-2xl border border-[#D4DDE6] bg-[#F7F9FC] p-8 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE3EB] text-[#405B78]"><UploadCloud className="h-7 w-7" /></div><h2 className="mt-5 text-xl font-semibold text-[#24364B]">{title}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#64748B]">{description}</p><div className="mx-auto mt-6 max-w-xl rounded-xl border-2 border-dashed border-[#A9B9C9] bg-[#EDF1F5] p-8"><p className="text-sm text-[#64748B]">Drag and drop your CSV, XLSX or JSON file here.</p><button type="button" onClick={onUpload} className="mt-4 rounded-lg bg-[#405B78] px-4 py-2.5 text-sm font-medium text-white">Upload your first dataset</button></div><p className="mt-4 text-xs text-[#64748B]">Upload functionality is a visual placeholder for a future update.</p></div>; }
function DemoNotice() { return <div className="flex items-center gap-2 rounded-lg border border-[#D4DDE6] bg-[#DCE3EB] px-4 py-2 text-xs text-[#405B78]"><CheckCircle2 className="h-4 w-4" /> Demonstration data shown for interface preview only.</div>; }
function Status({ value }: { value: string }) { return <span className={`rounded-full px-2 py-1 text-xs font-medium ${value === "Ready" ? "bg-[#E7F4EA] text-[#27753C]" : "bg-[#FFF4D9] text-[#996B16]"}`}>{value}</span>; }
function ChartPanel({ title }: { title: string }) { return <section className="rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-5"><h2 className="font-semibold text-[#24364B]">{title}</h2><div className="mt-5 flex h-40 items-end gap-2 rounded-lg bg-[#EDF1F5] p-5">{[32, 48, 41, 63, 54, 72, 66, 82].map((height, index) => <div key={index} className="flex-1 rounded-t bg-[#647D98]" style={{ height: `${height}%` }} />)}</div><p className="mt-3 text-xs text-[#64748B]">Illustrative trend data for preview only.</p></section>; }
function InfoPanel({ title, children }: { title: string; children: React.ReactNode }) { return <section className="rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-5"><h2 className="mb-5 font-semibold text-[#24364B]">{title}</h2>{children}</section>; }
function Info({ label, value }: { label: string; value: string }) { return <div className="border-b border-[#D4DDE6] py-3 first:pt-0 last:border-b-0"><p className="text-xs text-[#64748B]">{label}</p><p className="mt-1 text-sm font-medium text-[#263445]">{value}</p></div>; }
function EditOrganization({ onClose, organizationName }: { onClose: () => void; organizationName: string }) { return <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#172B4D]/40 p-4"><div className="w-full max-w-lg rounded-2xl border border-[#D4DDE6] bg-[#F7F9FC] p-6"><h2 className="text-xl font-semibold text-[#24364B]">Edit Organization</h2><p className="mt-2 text-sm text-[#64748B]">Changes are preview-only and will not be saved.</p><label className="mt-5 block text-sm font-medium text-[#263445]">Organization name<input defaultValue={organizationName} className="mt-2 h-11 w-full rounded-lg border border-[#D4DDE6] bg-[#EDF1F5] px-3 text-sm" /></label><label className="mt-4 block text-sm font-medium text-[#263445]">Industry<input placeholder="Add industry" className="mt-2 h-11 w-full rounded-lg border border-[#D4DDE6] bg-[#EDF1F5] px-3 text-sm" /></label><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={onClose} className="rounded-lg border border-[#A9B9C9] px-4 py-2 text-sm text-[#405B78]">Close</button><button type="button" onClick={onClose} className="rounded-lg bg-[#405B78] px-4 py-2 text-sm font-medium text-white">Done</button></div></div></div>; }
