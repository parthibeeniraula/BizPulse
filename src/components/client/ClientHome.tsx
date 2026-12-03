"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Database, FileText, UploadCloud } from "lucide-react";
import { useClientModal } from "@/components/client/ClientShell";

interface DashboardData {
  organization: { id: string; name: string };
  datasets: { total: number };
  analyses: { total: number; completed: number; processing: number; failed: number };
  reports: { total: number };
  recentDatasets: {
    id: string;
    name: string;
    status: string;
    createdAt: string;
  }[];
  recentAnalyses: {
    id: string;
    name: string;
    analysisType: string;
    status: string;
    createdAt: string;
  }[];
  recentReports: {
    id: string;
    name: string;
    reportType: string;
    dataset: string;
    status: string;
    createdAt: string;
  }[];
}

export function ClientHome() {
  const openModal = useClientModal();
  const [data, setData] = useState<DashboardData | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/client/dashboard", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error("Unable to load dashboard");
        }
        return result.data as DashboardData;
      })
      .then((result) => {
        if (active) {
          setData(result);
          setFailed(false);
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [retry]);

  if (!data && failed) {
    return <DashboardState text="We couldn't load your workspace. Please try again." action={() => setRetry((value) => value + 1)} />;
  }
  if (!data) return <DashboardState text="Loading your workspace…" />;

  const empty = data.datasets.total === 0 && data.analyses.total === 0 && data.reports.total === 0;
  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-6 border-b border-[#D4DDE6] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#647D98]">Client workspace</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#24364B] sm:text-4xl">Welcome to {data.organization.name}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#64748B]">Review your organization’s data, analyses, and reports.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => openModal("analysis")} className="rounded-lg bg-[#405B78] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#24364B]">New analysis</button>
          <button type="button" onClick={() => openModal("upload")} className="rounded-lg border border-[#A9B9C9] bg-[#F7F9FC] px-4 py-2.5 text-sm font-medium text-[#405B78] hover:bg-[#DCE3EB]">Upload data</button>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Organization statistics">
        <Metric label="Datasets" value={data.datasets.total} href="/client/data" icon={<Database className="h-5 w-5" />} />
        <Metric label="Analyses" value={data.analyses.total} href="/client/analytics" icon={<BarChart3 className="h-5 w-5" />} />
        <Metric label="Completed analyses" value={data.analyses.completed} href="/client/analytics" icon={<BarChart3 className="h-5 w-5" />} />
        <Metric label="Reports" value={data.reports.total} href="/client/reports" icon={<FileText className="h-5 w-5" />} />
      </section>

      {empty && (
        <section className="rounded-2xl border border-[#D4DDE6] bg-[#F7F9FC] p-8 text-center">
          <UploadCloud className="mx-auto h-8 w-8 text-[#405B78]" />
          <h2 className="mt-4 text-xl font-semibold text-[#24364B]">No workspace data yet</h2>
          <p className="mt-2 text-sm text-[#64748B]">Upload a dataset to get started. File storage is not enabled yet.</p>
          <button type="button" onClick={() => openModal("upload")} className="mt-5 rounded-lg bg-[#405B78] px-4 py-2.5 text-sm font-medium text-white">Upload dataset</button>
        </section>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <RecordTable
          title="Recent datasets"
          rows={data.recentDatasets.map((dataset) => ({
            id: dataset.id,
            name: dataset.name,
            detail: "Dataset",
            status: dataset.status,
            createdAt: dataset.createdAt,
            href: "/client/data",
          }))}
          emptyText="No datasets are available yet."
        />
        <RecordTable
          title="Recent analyses"
          rows={data.recentAnalyses.map((analysis) => ({
            id: analysis.id,
            name: analysis.name,
            detail: analysis.analysisType,
            status: analysis.status,
            createdAt: analysis.createdAt,
            href: "/client/analytics",
          }))}
          emptyText="No analyses have been created yet."
        />
        <RecordTable
          title="Recent reports"
          rows={data.recentReports.map((report) => ({
            id: report.id,
            name: report.name,
            detail: report.dataset,
            status: report.status,
            createdAt: report.createdAt,
            href: `/client/reports/${report.id}`,
          }))}
          emptyText="No reports have been generated yet."
        />
      </div>
    </div>
  );
}

function Metric({ label, value, href, icon }: { label: string; value: number; href: string; icon: React.ReactNode }) {
  return (
    <Link href={href} aria-label={`View ${label.toLowerCase()}`} className="block rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-5 transition-colors hover:border-[#647D98] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#405B78]">
      <div className="flex items-center justify-between text-[#405B78]">{icon}<span className="text-sm text-[#64748B]">{label}</span></div>
      <p className="mt-4 text-2xl font-semibold text-[#24364B]">{value}</p>
    </Link>
  );
}

function RecordTable({
  title,
  rows,
  emptyText,
}: {
  title: string;
  rows: { id: string; name: string; detail: string; status: string; createdAt: string; href?: string }[];
  emptyText: string;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#D4DDE6] bg-[#F7F9FC]">
      <div className="flex items-center justify-between border-b border-[#D4DDE6] p-5">
        <h2 className="font-semibold text-[#24364B]">{title}</h2>
        <span className="text-xs text-[#64748B]">{rows.length} records</span>
      </div>
      {rows.length === 0 ? (
        <p className="p-6 text-sm text-[#64748B]">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-[#D4DDE6]">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                {row.href ? <Link href={row.href} className="truncate font-medium text-[#263445] hover:text-[#405B78]">{row.name}</Link> : <p className="truncate font-medium text-[#263445]">{row.name}</p>}
                <p className="mt-1 text-xs text-[#64748B]">{row.detail} · {new Date(row.createdAt).toLocaleDateString()}</p>
              </div>
              <span className="shrink-0 rounded-full bg-[#DCE3EB] px-2.5 py-1 text-xs font-medium text-[#405B78]">{row.status}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DashboardState({ text, action }: { text: string; action?: () => void }) {
  return (
    <div role="status" className="rounded-xl border border-[#D4DDE6] bg-[#F7F9FC] p-8 text-center text-sm text-[#64748B]">
      <p>{text}</p>
      {action && <button type="button" onClick={action} className="mt-4 rounded-lg bg-[#405B78] px-4 py-2 text-sm font-medium text-white">Retry</button>}
    </div>
  );
}
