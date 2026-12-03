import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import { ClientReportDetail } from "@/components/client/ClientWorkspacePages";
import { ApiRequestError } from "@/lib/api/responses";
import { requireClientContext } from "@/lib/auth/session";
import { getClientReport } from "@/services/client/client-dashboard.service";

export default async function ReportDetailsPage({ params }: { params: Promise<{ reportId: string }> }) {
  await connection();
  const { reportId } = await params;
  const parsedId = z.string().cuid().safeParse(reportId);
  if (!parsedId.success) notFound();

  const { membership } = await requireClientContext();
  let report;
  try {
    report = await getClientReport(membership.organizationId, parsedId.data);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) notFound();
    throw error;
  }
  return <ClientReportDetail report={report} />;
}
