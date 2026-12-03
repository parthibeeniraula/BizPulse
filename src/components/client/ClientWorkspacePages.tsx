"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Download } from "lucide-react";
import { useClientModal } from "@/components/client/ClientShell";

type DatasetRow = {
  id: string;
  name: string;
  filename: string;
  format: string;
  fileSize: string;
  status: string;
  createdAt: string | Date;
  uploadedBy: string;
};

type AnalysisRow = {
  id: string;
  datasetId: string;
  dataset: string;
  analysisType: string;
  status: string;
  createdAt: string | Date;
  completedAt: string | Date | null;
};

type ReportRow = {
  id: string;
  title: string;
  reportType: string;
  status: string;
  createdAt: string | Date;
  dataset: { id: string; name: string };
};

export function ClientDataPage({ datasets }: { datasets: DatasetRow[] }) {
  const openModal = useClientModal();
  return (
    <PageFrame title="Your datasets" description="Review the datasets available to your organization." action={<button type="button" onClick={() => openModal("upload")} className="rounded-lg bg-[#405B78] px-4 py-2.5 text-sm font-medium text-white">Upload data</button>}>
      {datasets.length === 0 ? <EmptyState>No datasets are available to this workspace yet.</EmptyState> : (
        <div className="overflow-x-auto rounded-xl border border-[#D4DDE6] bg-[#F7F9FC]">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[#EDF1F5] text-xs text-[#64748B]"><tr>{["Dataset", "File", "Format", "Size", "Uploaded by", "Status", "Created"].map((item) => <th key={item} className="px-5 py-3 font-medium">{item}</th>)}</tr></thead>
            <tbody className="divide-y divide-[#D4DDE6]">
              {datasets.map((dataset) => <tr key={dataset.id}>
                <td className="px-5 py-4 font-medium text-[#263445]">{dataset.name}</td>
                <td className="px-5 py-4 text-[#64748B]">{dataset.filename}</td>
                <td className="px-5 py-4 text-[#64748B]">{dataset.format}</td>
                <td className="px-5 py-4 text-[#64748B]">{formatBytes(dataset.fileSize)}</td>
                <td className="px-5 py-4 text-[#64748B]">{dataset.uploadedBy}</td>
                <td className="px-5 py-4"><Status status={dataset.status} /></td>
                <td className="px-5 py-4 text-[#64748B]">{formatDate(dataset.createdAt)}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      )}
    </PageFrame>
  );
}

export function ClientAnalyticsPage({ analyses }: { analyses: AnalysisRow[] }) {
  const openModal = useClientModal();
  return (
    <PageFrame title="Business analytics" description="Track analysis records and their processing status." action={<button type="button" onClick={() => openModal("analysis")} className="rounded-lg bg-[#405B78] px-4 py-2.5 text-sm font-medium text-white">New analysis</button>}>
      {analyses.length === 0 ? <EmptyState>No analyses have been created yet. Select one of your datasets to begin.</EmptyState> : (
        <div className="overflow-x-auto rounded-xl border border-[#D4DDE6] bg-[#F7F9FC]">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-[#EDF1F5] text-xs text-[#64748B]"><tr>{["Analysis", "Dataset", "Status", "Created", "Completed"].map((item) => <th key={item} className="px-5 py-3 font-medium">{item}</th>)}</tr></thead>
            <tbody className="divide-y divide-[#D4DDE6]">
              {analyses.map((analysis) => <tr key={analysis.id}>
                <td className="px-5 py-4 font-medium text-[#263445]">{analysis.analysisType}</td>
                <td className="px-5 py-4 text-[#64748B]">{analysis.dataset}</td>
                <td className="px-5 py-4"><Status status={analysis.status} /></td>
                <td className="px-5 py-4 text-[#64748B]">{formatDate(analysis.createdAt)}</td>
                <td className="px-5 py-4 text-[#64748B]">{analysis.completedAt ? formatDate(analysis.completedAt) : "—"}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-sm text-[#64748B]">Analysis reports are generated from stored dataset metadata using deterministic processing; no AI or Python service is required.</p>
    </PageFrame>
  );
}

export function ClientReportsPage({ reports }: { reports: ReportRow[] }) {
  return (
    <PageFrame title="Reports" description="Review reports stored for your organization.">
      {reports.length === 0 ? <EmptyState>No reports have been generated yet.</EmptyState> : (
        <div className="overflow-x-auto rounded-xl border border-[#D4DDE6] bg-[#F7F9FC]">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-[#EDF1F5] text-xs text-[#64748B]"><tr>{["Report", "Dataset", "Type", "Status", "Created", "Action"].map((item) => <th key={item} className="px-5 py-3 font-medium">{item}</th>)}</tr></thead>
            <tbody className="divide-y divide-[#D4DDE6]">
              {reports.map((report) => <tr key={report.id}>
                <td className="px-5 py-4 font-medium text-[#263445]">{report.title}</td>
                <td className="px-5 py-4 text-[#64748B]">{report.dataset.name}</td>
                <td className="px-5 py-4 text-[#64748B]">{report.reportType}</td>
                <td className="px-5 py-4"><Status status={report.status} /></td>
                <td className="px-5 py-4 text-[#64748B]">{formatDate(report.createdAt)}</td>
                <td className="px-5 py-4"><Link href={`/client/reports/${report.id}`} className="font-medium text-[#405B78]">View report</Link></td>
              </tr>)}
            </tbody>
          </table>
        </div>
      )}
    </PageFrame>
  );
}

type OrganizationData = {
  id: string;
  name: string;
  status: string;
  createdAt: string | Date;
};

type MemberData = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  joinedAt: string | Date;
};

export function ClientOrganizationPage({ organization, members }: { organization: OrganizationData; members: MemberData[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(organization.name);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [inviteError, setInviteError] = useState("");

  async function saveOrganization(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/v1/client/organization", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setError("We couldn't save the organization details. Please check the fields and try again.");
        return;
      }
      setEditing(false);
      router.refresh();
    } catch {
      setError("We couldn't reach BizPulse. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function inviteAnalyst(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInviteError("");
    setInviteMessage("");
    try {
      const response = await fetch("/api/v1/client/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setInviteError("We couldn't send the invitation. Please verify the email and try again.");
        return;
      }
      setInviteEmail("");
      setInviteMessage("Analyst invitation created.");
      router.refresh();
    } catch {
      setInviteError("We couldn't reach BizPulse. Please try again.");
    }
  }

  return (
    <PageFrame title="Organization" description="Manage your organization profile and members." action={<button type="button" onClick={() => setEditing(true)} className="rounded-lg bg-[#405B78] px-4 py-2.5 text-sm font-medium text-white">Edit organization</button>}>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-5">
          <h2 className="mb-4 font-semibold text-[#24364B]">Organization profile</h2>
          <Info label="Name" value={organization.name} />
          <Info label="Status" value={organization.status} />
          <Info label="Created" value={formatDate(organization.createdAt)} />
        </section>
        <section className="rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-5">
          <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-semibold text-[#24364B]">Members</h2><span className="text-xs text-[#64748B]">{members.length}</span></div>
          {members.length === 0 ? <p className="text-sm text-[#64748B]">No organization members found.</p> : <ul className="divide-y divide-[#D4DDE6]">{members.map((member) => <li key={member.id} className="flex items-center justify-between gap-3 py-3"><div><p className="text-sm font-medium text-[#263445]">{member.name}</p><p className="text-xs text-[#64748B]">{member.email}</p></div><span className="text-xs text-[#405B78]">{member.role}</span></li>)}</ul>}
          <form onSubmit={inviteAnalyst} className="mt-5 border-t border-[#D4DDE6] pt-5">
            <label className="block text-sm font-medium text-[#263445]">Invite an analyst<input required type="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} className="mt-2 h-10 w-full rounded-lg border border-[#D4DDE6] bg-white px-3 text-sm" /></label>
            {inviteMessage && <p role="status" className="mt-3 text-sm text-green-700">{inviteMessage}</p>}
            {inviteError && <p role="alert" className="mt-3 text-sm text-red-700">{inviteError}</p>}
            <button type="submit" className="mt-3 rounded-lg border border-[#A9B9C9] px-4 py-2 text-sm font-medium text-[#405B78]">Send invitation</button>
          </form>
        </section>
      </div>
      {editing && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#172B4D]/40 p-4">
          <form onSubmit={saveOrganization} className="w-full max-w-lg rounded-2xl border border-[#D4DDE6] bg-[#F7F9FC] p-6">
            <h2 className="text-xl font-semibold text-[#24364B]">Edit organization</h2>
            <label className="mt-5 block text-sm font-medium text-[#263445]">Name<input required minLength={2} maxLength={150} value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-10 w-full rounded-lg border border-[#D4DDE6] bg-white px-3 text-sm" /></label>
            {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
            <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setEditing(false)} className="rounded-lg border border-[#A9B9C9] px-4 py-2 text-sm text-[#405B78]">Cancel</button><button type="submit" disabled={saving} className="rounded-lg bg-[#405B78] px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{saving ? "Saving…" : "Save changes"}</button></div>
          </form>
        </div>
      )}
    </PageFrame>
  );
}

export function ClientReportDetail({ report }: { report: ReportRow & { content: unknown } }) {
  const serializedContent = JSON.stringify(report.content, null, 2);
  function downloadReport() {
    const reportFile = JSON.stringify({
      title: report.title,
      reportType: report.reportType,
      createdAt: report.createdAt,
      content: report.content,
    }, null, 2);
    const url = URL.createObjectURL(new Blob([reportFile], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${report.title}.json`.replace(/[^a-zA-Z0-9._-]/g, "_");
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <PageFrame title={report.title} description={`${report.dataset.name} · ${report.reportType} · ${formatDate(report.createdAt)}`} action={<button type="button" onClick={downloadReport} className="inline-flex items-center gap-2 rounded-lg border border-[#A9B9C9] px-4 py-2 text-sm font-medium text-[#405B78]"><Download className="h-4 w-4" /> Download report</button>}>
      <div className="rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-5">
        <h2 className="font-semibold text-[#24364B]">Stored report results</h2>
        {serializedContent && serializedContent !== "{}" ? <pre className="mt-4 overflow-x-auto whitespace-pre-wrap text-sm leading-6 text-[#64748B]">{serializedContent}</pre> : <p className="mt-3 text-sm text-[#64748B]">This report has no stored results.</p>}
      </div>
    </PageFrame>
  );
}

function PageFrame({ title, description, action, children }: { title: string; description: string; action?: React.ReactNode; children: React.ReactNode }) {
  return <div className="space-y-8"><header className="flex flex-col gap-5 border-b border-[#D4DDE6] pb-8 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#647D98]">Workspace</p><h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#24364B]">{title}</h1><p className="mt-2 text-sm text-[#64748B]">{description}</p></div>{action}</header>{children}</div>;
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed border-[#A9B9C9] bg-[#F7F9FC] p-8 text-center text-sm text-[#64748B]">{children}</div>;
}

function Status({ status }: { status: string }) {
  const positive = ["READY", "COMPLETED"].includes(status);
  const warning = ["PENDING", "PROCESSING", "UPLOADED"].includes(status);
  const style = positive ? "bg-[#E7F4EA] text-[#27753C]" : warning ? "bg-[#FFF4D9] text-[#996B16]" : "bg-[#FBE7E7] text-[#A53B3B]";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${style}`}>{status}</span>;
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="border-b border-[#D4DDE6] py-3 last:border-b-0"><p className="text-xs text-[#64748B]">{label}</p><p className="mt-1 text-sm font-medium text-[#263445]">{value}</p></div>;
}

function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString();
}

function formatBytes(value: string) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let amount = bytes / 1024;
  let unit = 0;
  while (amount >= 1024 && unit < units.length - 1) {
    amount /= 1024;
    unit += 1;
  }
  return `${amount.toFixed(1)} ${units[unit]}`;
}
