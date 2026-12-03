import "server-only";
import { ApiRequestError } from "@/lib/api/errors";
import { prisma } from "@/lib/db/prisma";
import type { AuthUser } from "@/lib/auth/session";
import type { Membership, Organization } from "@/generated/prisma";
import { notifyWorkspaceAndPlatform } from "@/services/notifications/notifications.service";

type ClientContext = {
  user: AuthUser;
  membership: Membership & { organization: Organization };
};

export async function createDeterministicAnalysis(
  context: ClientContext,
  input: { datasetId: string; analysisType: string }
) {
  const organizationId = context.membership.organizationId;
  const dataset = await prisma.dataset.findFirst({
    where: { id: input.datasetId, organizationId },
    select: {
      id: true,
      name: true,
      rowCount: true,
      columnCount: true,
      columns: {
        orderBy: { position: "asc" },
        select: {
          name: true,
          dataType: true,
          inferredType: true,
          nullable: true,
          missingCount: true,
          uniqueCount: true,
        },
      },
    },
  });
  if (!dataset) throw new ApiRequestError("Dataset not found", 404);

  const missingCells = dataset.columns.reduce(
    (total, column) => total + column.missingCount,
    0
  );
  const summary = {
    method: "deterministic-dataset-profile",
    note: "This report summarizes stored dataset metadata and does not use AI or Python.",
    dataset: {
      id: dataset.id,
      name: dataset.name,
      rowCount: dataset.rowCount,
      columnCount: dataset.columnCount ?? dataset.columns.length,
    },
    dataQuality: {
      missingCells,
      columnsWithMissingValues: dataset.columns.filter((column) => column.missingCount > 0).length,
      missingRatePercent:
        dataset.rowCount && dataset.columns.length > 0
          ? Number(((missingCells / (dataset.rowCount * dataset.columns.length)) * 100).toFixed(2))
          : null,
    },
    columns: dataset.columns.map((column) => ({
      name: column.name,
      dataType: column.dataType ?? column.inferredType ?? "unknown",
      nullable: column.nullable,
      missingCount: column.missingCount,
      uniqueCount: column.uniqueCount,
    })),
  };
  const startedAt = new Date();

  return prisma.$transaction(async (transaction) => {
    const analysis = await transaction.analysis.create({
      data: {
        datasetId: dataset.id,
        userId: context.user.id,
        name: input.analysisType,
        analysisType: input.analysisType,
        status: "COMPLETED",
        completedAt: startedAt,
      },
      select: {
        id: true,
        datasetId: true,
        name: true,
        analysisType: true,
        status: true,
        createdAt: true,
        completedAt: true,
      },
    });

    await transaction.analysisResult.create({
      data: {
        analysisId: analysis.id,
        resultType: input.analysisType,
        resultData: summary,
      },
    });

    const report = await transaction.report.create({
      data: {
        analysisId: analysis.id,
        title: `${dataset.name} — ${input.analysisType} report`,
        reportType: input.analysisType,
        status: "COMPLETED",
        content: summary,
      },
      select: { id: true },
    });

    if (missingCells > 0) {
      await transaction.recommendation.create({
        data: {
          analysisId: analysis.id,
          organizationId,
          datasetId: dataset.id,
          title: "Review missing dataset values",
          explanation: `${missingCells} missing value${missingCells === 1 ? "" : "s"} were recorded across ${dataset.columns.length} columns.`,
          suggestedAction: "Review the affected columns and correct or document missing values.",
          evidence: {
            missingCells,
            columnsWithMissingValues: summary.dataQuality.columnsWithMissingValues,
          },
        },
      });
    }

    await transaction.processingJob.create({
      data: {
        datasetId: dataset.id,
        jobType: "DETERMINISTIC_ANALYSIS",
        status: "COMPLETED",
        result: { analysisId: analysis.id, reportId: report.id },
        startedAt,
        completedAt: startedAt,
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId,
        userId: context.user.id,
        analysisId: analysis.id,
        action: "ANALYSIS_COMPLETED",
        entityType: "Analysis",
        entityId: analysis.id,
        details: { analysisType: input.analysisType, datasetId: dataset.id },
      },
    });

    await notifyWorkspaceAndPlatform(transaction, organizationId, {
      type: "SYSTEM",
      title: "Analysis completed",
      message: `${input.analysisType} is ready for ${dataset.name}.`,
    });

    return { ...analysis, reportId: report.id };
  });
}
