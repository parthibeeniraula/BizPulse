"use client";

import Link from "next/link";
import { FileText, Search, SlidersHorizontal } from "lucide-react";

const reports = [
  ["Sales Performance Analysis", "Sales Q3.csv", "Oct 24, 2026", "Ready"],
  ["Expense Trend Analysis", "Finance 2026.xlsx", "Oct 18, 2026", "Ready"],
  ["Customer Segmentation", "Customers.json", "Oct 10, 2026", "Processing"],
];

export function ClientReports() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 border-b border-[#D4DDE6] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#647D98]">Workspace</p><h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#24364B]">Reports</h1><p className="mt-2 text-sm text-[#64748B]">Review your business analyses and decision-support reports.</p></div>
        <Link href="/client/dashboard?preview=returning" className="cursor-pointer rounded-lg bg-[#405B78] px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-[#24364B]">+ New analysis</Link>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" /><input className="h-11 w-full rounded-lg border border-[#D4DDE6] bg-[#F7F9FC] pl-10 pr-3 text-sm text-[#263445] outline-none focus:border-[#647D98]" placeholder="Search reports" /></div><button type="button" className="flex h-11 items-center justify-center gap-2 rounded-lg border border-[#D4DDE6] bg-[#F7F9FC] px-4 text-sm text-[#405B78]"><SlidersHorizontal className="h-4 w-4" /> All statuses</button></div>
      <div className="overflow-hidden rounded-xl border border-[#D4DDE6] bg-[#F7F9FC]"><div className="flex items-center gap-3 border-b border-[#D4DDE6] p-5"><FileText className="h-5 w-5 text-[#405B78]" /><h2 className="font-semibold text-[#24364B]">All reports</h2><span className="rounded-full bg-[#DCE3EB] px-2 py-1 text-xs text-[#647D98]">{reports.length} reports</span></div><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-[#EDF1F5] text-xs text-[#64748B]"><tr>{["Report name", "Dataset", "Created date", "Status", "Action"].map((item) => <th key={item} className="px-5 py-3 font-medium">{item}</th>)}</tr></thead><tbody className="divide-y divide-[#D4DDE6]">{reports.map(([name, dataset, date, status]) => <tr key={name}><td className="px-5 py-4 font-medium text-[#263445]">{name}</td><td className="px-5 py-4 text-[#64748B]">{dataset}</td><td className="px-5 py-4 text-[#64748B]">{date}</td><td className="px-5 py-4"><span className={`rounded-full px-2 py-1 text-xs font-medium ${status === "Ready" ? "bg-[#E7F4EA] text-[#27753C]" : "bg-[#FFF4D9] text-[#996B16]"}`}>{status}</span></td><td className="px-5 py-4"><Link href="/client/reports/sample-report" className="font-medium text-[#405B78] hover:text-[#24364B]">View report</Link></td></tr>)}</tbody></table></div></div>
    </div>
  );
}
