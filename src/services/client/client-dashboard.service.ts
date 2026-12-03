import "server-only";
import { prisma } from "@/lib/db/prisma";
import { ApiRequestError } from "@/lib/api/responses";
import { notifyWorkspaceAndPlatform } from "@/services/notifications/notifications.service";
import { createDeterministicAnalysis } from "@/services/analytics/deterministic-analysis.service";
import type { AuthUser } from "@/lib/auth/session";
import type {
  AnalysisStatus,
  DatasetStatus,
  Membership,
  Organization,
  Prisma,
} from "@/generated/prisma";

type ClientContext = {
  user: AuthUser;
  membership: Membership & { organization: Organization };
};

export async function getClientDashboard(context: ClientContext) {
  const organizationId = context.membership.organizationId;
  const analysisWhere = { dataset: { is: { organizationId } } };
  const reportWhere = {
    analysis: { is: { dataset: { is: { organizationId } } } },
  };
  const [
    datasets,
    recentDatasets,
    analyses,
    pending,
    completed,
    processing,
    failed,
    reports,
    recentAnalyses,
    recentReports,
    recentRecommendations,
  ] = await Promise.all([
    prisma.dataset.count({ where: { organizationId } }),
    prisma.dataset.findMany({
      where: { organizationId },
      orderBy: { uploadedAt: "desc" },
      take: 5,
      select: { id: true, name: true, status: true, uploadedAt: true },
    }),
    prisma.analysis.count({ where: analysisWhere }),
    prisma.analysis.count({ where: { ...analysisWhere, status: "PENDING" } }),
    prisma.analysis.count({ where: { ...analysisWhere, status: "COMPLETED" } }),
    prisma.analysis.count({ where: { ...analysisWhere, status: "PROCESSING" } }),
    prisma.analysis.count({ where: { ...analysisWhere, status: "FAILED" } }),
    prisma.report.count({ where: reportWhere }),
    prisma.analysis.findMany({
      where: analysisWhere,
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        analysisType: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.report.findMany({
      where: reportWhere,
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        reportType: true,
        status: true,
        createdAt: true,
        analysis: { select: { dataset: { select: { name: true } } } },
      },
    }),
    prisma.recommendation.findMany({
      where: {
        organizationId,
        analysis: { is: { dataset: { is: { organizationId } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
        analysis: { select: { name: true } },
      },
    }),
  ]);

  return {
    organization: {
      id: context.membership.organization.id,
      name: context.membership.organization.name,
    },
    datasets: { total: datasets },
    analyses: { total: analyses, pending, completed, processing, failed },
    reports: { total: reports },
    recentDatasets: recentDatasets.map((dataset) => ({
      id: dataset.id,
      name: dataset.name,
      status: dataset.status,
      createdAt: dataset.uploadedAt,
    })),
    recentAnalyses: recentAnalyses.map((analysis) => ({
      id: analysis.id,
      name: analysis.name,
      analysisType: analysis.analysisType,
      status: analysis.status,
      createdAt: analysis.createdAt,
    })),
    recentReports: recentReports.map((report) => ({
      id: report.id,
      name: report.title,
      reportType: report.reportType,
      dataset: report.analysis.dataset.name,
      status: report.status,
      createdAt: report.createdAt,
    })),
    recentRecommendations: recentRecommendations.map((recommendation) => ({
      id: recommendation.id,
      title: recommendation.title,
      status: recommendation.status,
      analysis: recommendation.analysis.name,
      createdAt: recommendation.createdAt,
    })),
  };
}

export async function listClientDatasets(organizationId: string) {
  const datasets = await prisma.dataset.findMany({
    where: { organizationId },
    orderBy: { uploadedAt: "desc" },
    select: {
      id: true,
      name: true,
      originalFileName: true,
      fileType: true,
      fileSize: true,
      status: true,
      uploadedAt: true,
      uploadedBy: { select: { name: true } },
    },
  });

  return datasets.map((dataset) => ({
    id: dataset.id,
    name: dataset.name,
    filename: dataset.originalFileName,
    format: dataset.fileType,
    fileSize: dataset.fileSize.toString(),
    status: dataset.status,
    createdAt: dataset.uploadedAt,
    uploadedBy: dataset.uploadedBy.name,
  }));
}

export async function getClientDatasetsPage(
  organizationId: string,
  filters: { page: number; pageSize: number; search?: string; status?: DatasetStatus }
) {
  const where: Prisma.DatasetWhereInput = { organizationId };
  if (filters.status) where.status = filters.status;
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { originalFileName: { contains: filters.search, mode: "insensitive" } },
    ];
  }
  const [total, datasets] = await prisma.$transaction([
    prisma.dataset.count({ where }),
    prisma.dataset.findMany({
      where,
      orderBy: { uploadedAt: "desc" },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
      select: {
        id: true,
        name: true,
        originalFileName: true,
        fileType: true,
        fileSize: true,
        status: true,
        uploadedAt: true,
        uploadedBy: { select: { name: true } },
      },
    }),
  ]);
  return {
    items: datasets.map((dataset) => ({
      id: dataset.id,
      name: dataset.name,
      filename: dataset.originalFileName,
      format: dataset.fileType,
      fileSize: dataset.fileSize.toString(),
      status: dataset.status,
      createdAt: dataset.uploadedAt,
      uploadedBy: dataset.uploadedBy.name,
    })),
    page: filters.page,
    pageSize: filters.pageSize,
    total,
    pages: Math.ceil(total / filters.pageSize),
  };
}

export async function getClientDataset(organizationId: string, id: string) {
  const dataset = await prisma.dataset.findFirst({
    where: { id, organizationId },
    select: {
      id: true,
      name: true,
      originalFileName: true,
      fileType: true,
      fileSize: true,
      status: true,
      uploadedAt: true,
      uploadedBy: { select: { name: true } },
      columns: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          name: true,
          dataType: true,
          nullable: true,
          position: true,
          missingCount: true,
          uniqueCount: true,
        },
      },
      processingJobs: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          jobType: true,
          status: true,
          error: true,
          startedAt: true,
          completedAt: true,
          createdAt: true,
        },
      },
    },
  });
  if (!dataset) throw new ApiRequestError("Dataset not found", 404);

  return {
    id: dataset.id,
    name: dataset.name,
    filename: dataset.originalFileName,
    format: dataset.fileType,
    fileSize: dataset.fileSize.toString(),
    status: dataset.status,
    createdAt: dataset.uploadedAt,
    uploadedBy: dataset.uploadedBy.name,
    columns: dataset.columns,
    processingJobs: dataset.processingJobs,
  };
}

export async function listClientAnalyses(organizationId: string) {
  const analyses = await prisma.analysis.findMany({
    where: { dataset: { is: { organizationId } } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      analysisType: true,
      status: true,
      createdAt: true,
      completedAt: true,
      updatedAt: true,
      dataset: { select: { id: true, name: true } },
    },
  });

  return analyses.map((analysis) => ({
    id: analysis.id,
    datasetId: analysis.dataset.id,
    dataset: analysis.dataset.name,
    name: analysis.name,
    analysisType: analysis.analysisType,
    status: analysis.status,
    createdAt: analysis.createdAt,
    updatedAt: analysis.updatedAt,
    completedAt: analysis.completedAt,
  }));
}

export async function getClientAnalysesPage(
  organizationId: string,
  filters: { page: number; pageSize: number; search?: string; status?: AnalysisStatus }
) {
  const where: Prisma.AnalysisWhereInput = {
    dataset: { is: { organizationId } },
  };
  if (filters.status) where.status = filters.status;
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { analysisType: { contains: filters.search, mode: "insensitive" } },
      { dataset: { is: { name: { contains: filters.search, mode: "insensitive" } } } },
    ];
  }
  const [total, analyses] = await prisma.$transaction([
    prisma.analysis.count({ where }),
    prisma.analysis.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
      select: {
        id: true,
        name: true,
        analysisType: true,
        status: true,
        createdAt: true,
        completedAt: true,
        dataset: { select: { id: true, name: true } },
      },
    }),
  ]);
  return {
    items: analyses.map((analysis) => ({
      id: analysis.id,
      name: analysis.name,
      analysisType: analysis.analysisType,
      status: analysis.status,
      createdAt: analysis.createdAt,
      completedAt: analysis.completedAt,
      dataset: analysis.dataset,
    })),
    page: filters.page,
    pageSize: filters.pageSize,
    total,
    pages: Math.ceil(total / filters.pageSize),
  };
}

export async function getClientAnalysis(organizationId: string, id: string) {
  const analysis = await prisma.analysis.findFirst({
    where: { id, dataset: { is: { organizationId } } },
    select: {
      id: true,
      name: true,
      analysisType: true,
      status: true,
      createdAt: true,
      completedAt: true,
      updatedAt: true,
      dataset: { select: { id: true, name: true } },
      results: {
        orderBy: { createdAt: "desc" },
        select: { id: true, resultType: true, resultData: true, createdAt: true },
      },
      anomalies: {
        orderBy: { detectedAt: "desc" },
        select: {
          id: true,
          title: true,
          description: true,
          severity: true,
          score: true,
          details: true,
          detectedAt: true,
        },
      },
      forecasts: {
        orderBy: { forecastDate: "asc" },
        select: {
          id: true,
          metric: true,
          forecastDate: true,
          value: true,
          lowerBound: true,
          upperBound: true,
          modelName: true,
        },
      },
      recommendations: {
        where: { organizationId },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          explanation: true,
          suggestedAction: true,
          status: true,
          evidence: true,
          createdAt: true,
        },
      },
    },
  });
  if (!analysis) throw new ApiRequestError("Analysis not found", 404);

  return {
    id: analysis.id,
    datasetId: analysis.dataset.id,
    dataset: analysis.dataset.name,
    name: analysis.name,
    analysisType: analysis.analysisType,
    status: analysis.status,
    results: analysis.results,
    anomalies: analysis.anomalies,
    forecasts: analysis.forecasts,
    recommendations: analysis.recommendations,
    createdAt: analysis.createdAt,
    updatedAt: analysis.updatedAt,
    completedAt: analysis.completedAt,
  };
}

export async function createClientAnalysis(
  context: ClientContext,
  input: { datasetId: string; analysisType: string }
) {
  return createDeterministicAnalysis(context, input);
}

export async function listClientReports(organizationId: string) {
  const reports = await prisma.report.findMany({
    where: { analysis: { is: { dataset: { is: { organizationId } } } } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      reportType: true,
      status: true,
      createdAt: true,
      content: true,
      analysis: {
        select: {
          id: true,
          name: true,
          dataset: { select: { id: true, name: true } },
        },
      },
    },
  });
  return reports.map((report) => ({
    id: report.id,
    title: report.title,
    reportType: report.reportType,
    status: report.status,
    createdAt: report.createdAt,
    dataset: report.analysis.dataset,
    analysis: { id: report.analysis.id, name: report.analysis.name },
    content: report.content,
  }));
}

export async function getClientReportsPage(
  organizationId: string,
  filters: { page: number; pageSize: number; search?: string }
) {
  const where: Prisma.ReportWhereInput = {
    analysis: { is: { dataset: { is: { organizationId } } } },
  };
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: "insensitive" } },
      { reportType: { contains: filters.search, mode: "insensitive" } },
      { analysis: { is: { name: { contains: filters.search, mode: "insensitive" } } } },
    ];
  }
  const [total, reports] = await prisma.$transaction([
    prisma.report.count({ where }),
    prisma.report.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
      select: {
        id: true,
        title: true,
        reportType: true,
        status: true,
        createdAt: true,
        analysis: {
          select: {
            id: true,
            name: true,
            dataset: { select: { id: true, name: true } },
          },
        },
      },
    }),
  ]);
  return {
    items: reports.map((report) => ({
      id: report.id,
      title: report.title,
      reportType: report.reportType,
      status: report.status,
      createdAt: report.createdAt,
      analysis: { id: report.analysis.id, name: report.analysis.name },
      dataset: report.analysis.dataset,
    })),
    page: filters.page,
    pageSize: filters.pageSize,
    total,
    pages: Math.ceil(total / filters.pageSize),
  };
}

export async function getClientReport(organizationId: string, id: string) {
  const report = await prisma.report.findFirst({
    where: {
      id,
      analysis: { is: { dataset: { is: { organizationId } } } },
    },
    select: {
      id: true,
      title: true,
      reportType: true,
      status: true,
      content: true,
      createdAt: true,
      analysis: {
        select: {
          id: true,
          name: true,
          user: { select: { name: true } },
          dataset: { select: { id: true, name: true } },
        },
      },
    },
  });
  if (!report) throw new ApiRequestError("Report not found", 404);
  return {
    id: report.id,
    title: report.title,
    reportType: report.reportType,
    status: report.status,
    content: report.content,
    createdAt: report.createdAt,
    dataset: report.analysis.dataset,
    analysis: { id: report.analysis.id, name: report.analysis.name },
    createdBy: report.analysis.user.name,
  };
}

export async function getClientOrganization(context: ClientContext) {
  const organization = await prisma.organization.findUnique({
    where: { id: context.membership.organizationId },
    select: {
      id: true,
      name: true,
      status: true,
      createdAt: true,
    },
  });
  if (!organization) throw new ApiRequestError("Organization not found", 404);
  return organization;
}

export async function updateClientOrganization(
  context: ClientContext,
  data: { name?: string }
) {
  const organizationId = context.membership.organizationId;
  return prisma.$transaction(async (transaction) => {
    const organization = await transaction.organization.update({
      where: { id: organizationId },
      data,
      select: {
        id: true,
        name: true,
        status: true,
        createdAt: true,
      },
    });
    await transaction.auditLog.create({
      data: {
        organizationId,
        userId: context.user.id,
        action: "ORGANIZATION_UPDATED",
        entityType: "Organization",
        entityId: organizationId,
        details: { updatedFields: Object.keys(data) },
      },
    });
    await notifyWorkspaceAndPlatform(
      transaction,
      organizationId,
      {
        type: "SYSTEM",
        title: "Organization updated",
        message: "The organization profile was updated.",
      },
      context.user.id
    );
    return organization;
  });
}

export async function listClientOrganizationMembers(organizationId: string) {
  const memberships = await prisma.membership.findMany({
    where: {
      organizationId,
      role: { in: ["CLIENT", "ANALYST"] },
    },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      role: true,
      status: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
    },
  });
  return memberships.map((membership) => ({
    id: membership.id,
    name: membership.user.name,
    email: membership.user.email,
    role: membership.role,
    status: membership.status,
    joinedAt: membership.createdAt,
  }));
}

export async function listClientRecommendations(organizationId: string) {
  return prisma.recommendation.findMany({
    where: {
      organizationId,
      analysis: { is: { dataset: { is: { organizationId } } } },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      explanation: true,
      suggestedAction: true,
      status: true,
      evidence: true,
      createdAt: true,
      analysis: {
        select: {
          id: true,
          name: true,
          dataset: { select: { id: true, name: true } },
        },
      },
    },
  });
}

export async function listClientInvitations(organizationId: string) {
  const now = new Date();
  const invitations = await prisma.invitation.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      expiresAt: true,
      acceptedAt: true,
      createdAt: true,
      invitedBy: { select: { id: true, name: true } },
    },
  });

  return invitations.map((invitation) => ({
    id: invitation.id,
    email: invitation.email,
    role: invitation.role,
    status: invitation.acceptedAt
      ? "ACCEPTED"
      : invitation.status === "REVOKED"
        ? "REVOKED"
        : invitation.expiresAt <= now
          ? "EXPIRED"
          : invitation.status,
    expiresAt: invitation.expiresAt,
    acceptedAt: invitation.acceptedAt,
    createdAt: invitation.createdAt,
    invitedBy: invitation.invitedBy,
  }));
}

export async function getClientInvitation(organizationId: string, id: string) {
  const invitation = await prisma.invitation.findFirst({
    where: { id, organizationId, role: "ANALYST" },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      expiresAt: true,
      acceptedAt: true,
      createdAt: true,
      invitedBy: { select: { id: true, name: true } },
    },
  });
  if (!invitation) throw new ApiRequestError("Invitation not found", 404);

  const now = new Date();
  return {
    ...invitation,
    status: invitation.acceptedAt
      ? "ACCEPTED"
      : invitation.status === "REVOKED"
        ? "REVOKED"
        : invitation.expiresAt <= now
          ? "EXPIRED"
          : invitation.status,
  };
}

export async function revokeClientInvitation(context: ClientContext, id: string) {
  const now = new Date();
  return prisma.$transaction(async (transaction) => {
    const result = await transaction.invitation.updateMany({
      where: {
        id,
        organizationId: context.membership.organizationId,
        role: "ANALYST",
        status: "PENDING",
        acceptedAt: null,
        expiresAt: { gt: now },
      },
      data: { status: "REVOKED" },
    });
    if (result.count !== 1) {
      throw new ApiRequestError("Pending invitation not found", 404);
    }

    await transaction.auditLog.create({
      data: {
        organizationId: context.membership.organizationId,
        userId: context.user.id,
        action: "INVITATION_REVOKED",
        entityType: "Invitation",
        entityId: id,
      },
    });

    return { id, status: "REVOKED" };
  });
}

export async function listClientNotifications(context: ClientContext) {
  return prisma.notification.findMany({
    where: {
      userId: context.user.id,
      organizationId: context.membership.organizationId,
    },
    orderBy: { createdAt: "desc" },
    take: 25,
    select: {
      id: true,
      type: true,
      title: true,
      message: true,
      readAt: true,
      createdAt: true,
    },
  });
}

export async function markClientNotificationsRead(
  context: ClientContext,
  read: boolean
) {
  const result = await prisma.notification.updateMany({
    where: {
      userId: context.user.id,
      organizationId: context.membership.organizationId,
      readAt: read ? null : { not: null },
    },
    data: { readAt: read ? new Date() : null },
  });
  return { updated: result.count };
}

export async function markClientNotificationRead(
  context: ClientContext,
  id: string,
  read: boolean
) {
  const result = await prisma.notification.updateMany({
    where: {
      id,
      userId: context.user.id,
      organizationId: context.membership.organizationId,
    },
    data: { readAt: read ? new Date() : null },
  });
  if (result.count !== 1) throw new ApiRequestError("Notification not found", 404);

  return prisma.notification.findUniqueOrThrow({
    where: { id },
    select: { id: true, readAt: true },
  });
}
