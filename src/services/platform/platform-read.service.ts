import "server-only";
import { prisma } from "@/lib/db/prisma";
import { ApiRequestError } from "@/lib/api/responses";
import type { Prisma } from "@/generated/prisma";

export async function getPlatformDashboardSummary() {
  const now = new Date();
  const [
    clients,
    activeClients,
    users,
    activeUsers,
    datasets,
    analyses,
    completed,
    processing,
    failed,
    reports,
    invitations,
    dashboard,
  ] = await Promise.all([
    prisma.user.count({ where: { ownedOrganization: { isNot: null } } }),
    prisma.user.count({
      where: {
        status: "ACTIVE",
        ownedOrganization: { is: { status: "ACTIVE" } },
      },
    }),
    prisma.user.count(),
    prisma.user.count({ where: { status: "ACTIVE" } }),
    prisma.dataset.count(),
    prisma.analysis.count(),
    prisma.analysis.count({ where: { status: "COMPLETED" } }),
    prisma.analysis.count({ where: { status: "PROCESSING" } }),
    prisma.analysis.count({ where: { status: "FAILED" } }),
    prisma.report.count(),
    prisma.invitation.count({
      where: { status: "PENDING", expiresAt: { gt: now } },
    }),
    getPlatformDashboardData(),
  ]);

  return {
    clients: { total: clients, active: activeClients },
    users: { total: users, active: activeUsers },
    datasets: { total: datasets },
    analyses: { total: analyses, completed, processing, failed },
    reports: { total: reports },
    invitations: { pending: invitations },
    metrics: dashboard.metrics,
    clientsList: dashboard.clients,
    recentDatasets: dashboard.recentDatasets,
    recentAnalyses: dashboard.recentAnalyses,
    recentReports: dashboard.recentReports,
    recentActivity: dashboard.recentActivity,
    processingStatuses: dashboard.processingStatuses,
  };
}

const organizationSelection = {
  id: true,
  name: true,
  status: true,
  createdAt: true,
  owner: { select: { name: true, email: true } },
  _count: {
    select: {
      memberships: true,
      datasets: true,
    },
  },
  datasets: {
    select: {
      _count: {
        select: {
          analyses: true,
        },
      },
      analyses: {
        select: {
          _count: { select: { reports: true } },
        },
      },
    },
  },
} as const;

async function safeAuditRows(take: number) {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      action: true,
      entityType: true,
      entityId: true,
      createdAt: true,
      user: {
        select: {
          name: true,
          platformRole: true,
          memberships: { where: { status: "ACTIVE" }, select: { role: true } },
        },
      },
      organization: { select: { name: true } },
    },
  });

  return logs.map((log) => ({
    id: log.id,
    timestamp: log.createdAt.toLocaleString(),
    dateKey: log.createdAt.toISOString().slice(0, 10),
    user: log.user?.name ?? "System",
    role:
      log.user?.platformRole === "SUPER_ADMIN"
        ? "SUPER_ADMIN"
        : log.user
          ? log.user.memberships.some((membership) => membership.role === "CLIENT")
            ? "CLIENT"
            : log.user.memberships.some((membership) => membership.role === "ANALYST")
              ? "ANALYST"
                : "Unknown"
          : "Unknown",
    organization: log.organization?.name ?? "Platform",
    action: log.action,
    resource: [log.entityType, log.entityId].filter(Boolean).join(" · ") || "Not specified",
    status: "Recorded",
  }));
}

export async function getPlatformDashboardData() {
  const now = new Date();
  const [
    totalUsers,
    totalClients,
    activeClients,
    totalDatasets,
    totalAnalyses,
    totalReports,
    pendingInvitations,
    analysts,
    organizationOverview,
    recentDatasets,
    recentAnalyses,
    recentReports,
    recentActivity,
    analysisStatuses,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({
      where: { ownedOrganization: { isNot: null } },
    }),
    prisma.user.count({
      where: {
        status: "ACTIVE",
        ownedOrganization: { is: { status: "ACTIVE" } },
      },
    }),
    prisma.dataset.count(),
    prisma.analysis.count(),
    prisma.report.count(),
    prisma.invitation.count({ where: { status: "PENDING", expiresAt: { gt: now } } }),
    prisma.user.count({
      where: { memberships: { some: { role: "ANALYST", status: "ACTIVE" } } },
    }),
    prisma.organization.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: organizationSelection }),
    prisma.dataset.findMany({
      orderBy: { uploadedAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        status: true,
        uploadedAt: true,
        organization: { select: { name: true } },
        uploadedBy: { select: { name: true } },
      },
    }),
    prisma.analysis.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        analysisType: true,
        status: true,
        createdAt: true,
        completedAt: true,
        user: { select: { name: true } },
        dataset: {
          select: {
            name: true,
            organization: { select: { name: true } },
          },
        },
      },
    }),
    prisma.report.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        createdAt: true,
        status: true,
        analysis: {
          select: {
            user: { select: { name: true } },
            dataset: {
              select: {
                organization: { select: { name: true } },
              },
            },
          },
        },
      },
    }),
    safeAuditRows(6),
    prisma.analysis.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const statusCounts = Object.fromEntries(analysisStatuses.map((item) => [item.status, item._count._all]));
  const organizationList = organizationOverview.map((organization) => ({
    id: organization.id,
    name: organization.name,
    client: organization.owner?.name ?? "Pending Client invitation",
    users: organization._count.memberships,
    datasets: organization._count.datasets,
    analyses: organization.datasets.reduce((total, dataset) => total + dataset._count.analyses, 0),
    reports: organization.datasets.reduce(
      (total, dataset) =>
        total + dataset.analyses.reduce((count, analysis) => count + analysis._count.reports, 0),
      0
    ),
    status: organization.status,
    createdAt: organization.createdAt.toLocaleDateString(),
  }));

  return {
    metrics: [
      { label: "Total Clients", value: String(totalClients), detail: "Client accounts with a workspace membership" },
      { label: "Active Clients", value: String(activeClients), detail: "Active Client accounts in active workspaces" },
      { label: "Total Users", value: String(totalUsers), detail: "All registered accounts" },
      { label: "Total Analysts", value: String(analysts), detail: "Users with an active Analyst membership" },
      { label: "Total Datasets", value: String(totalDatasets), detail: "Platform-wide dataset records" },
      { label: "Total Analyses", value: String(totalAnalyses), detail: "User-created analytical operations" },
      { label: "Total Reports", value: String(totalReports), detail: "Generated report records" },
      { label: "Pending Invitations", value: String(pendingInvitations), detail: "Not accepted and not expired" },
    ],
    clients: organizationList,
    recentDatasets: recentDatasets.map((dataset) => ({
      id: dataset.id,
      name: dataset.name,
      organization: dataset.organization.name,
      uploadedBy: dataset.uploadedBy.name,
      status: dataset.status,
      createdAt: dataset.uploadedAt,
    })),
    recentAnalyses: recentAnalyses.map((analysis) => ({
      id: analysis.id,
      name: analysis.name,
      analysisType: analysis.analysisType,
      organization: analysis.dataset.organization.name,
      dataset: analysis.dataset.name,
      createdBy: analysis.user.name,
      status: analysis.status,
      createdAt: analysis.createdAt,
    })),
    recentReports: recentReports.map((report) => ({
      id: report.id,
      name: report.title,
      organization: report.analysis.dataset.organization.name,
      generatedBy: report.analysis.user.name,
      status: report.status === "COMPLETED"
        ? "Completed"
        : report.status === "PENDING"
          ? "Pending"
          : "Failed",
      createdAt: report.createdAt.toLocaleDateString(),
    })),
    recentActivity,
    processingStatuses: [
      { label: "Pending", count: statusCounts.PENDING ?? 0 },
      { label: "Processing", count: statusCounts.PROCESSING ?? 0 },
      { label: "Completed", count: statusCounts.COMPLETED ?? 0 },
      { label: "Failed", count: statusCounts.FAILED ?? 0 },
      { label: "Needs review", count: statusCounts.NEEDS_REVIEW ?? 0 },
    ],
  };
}

export async function getPlatformClients() {
  const clients = await prisma.user.findMany({
    where: {
      platformRole: "NONE",
      ownedOrganization: { isNot: null },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      createdAt: true,
      ownedOrganization: {
        select: {
          id: true,
          name: true,
          status: true,
          createdAt: true,
          _count: { select: { datasets: true, memberships: true } },
        },
      },
    },
  });

  return clients.map((client) => ({
    id: client.id,
    name: client.name,
    email: client.email,
    status: client.status,
    createdAt: client.createdAt,
    workspace: client.ownedOrganization
      ? {
          id: client.ownedOrganization.id,
          name: client.ownedOrganization.name,
          status: client.ownedOrganization.status,
          createdAt: client.ownedOrganization.createdAt,
          datasets: client.ownedOrganization._count.datasets,
          members: Math.max(client.ownedOrganization._count.memberships - 1, 0),
        }
      : null,
  }));
}

export async function getPlatformClientsPage(filters: {
  page: number;
  pageSize: number;
  search?: string;
  status?: "ACTIVE" | "SUSPENDED";
}) {
  const where: Prisma.UserWhereInput = {
    platformRole: "NONE",
    ownedOrganization: { isNot: null },
  };
  if (filters.status) where.status = filters.status;
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { email: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const [total, clients] = await prisma.$transaction([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        createdAt: true,
        ownedOrganization: {
          select: {
            id: true,
            name: true,
            status: true,
            createdAt: true,
            _count: { select: { datasets: true, memberships: true } },
          },
        },
      },
    }),
  ]);
  return {
    items: clients.map((client) => ({
      id: client.id,
      name: client.name,
      email: client.email,
      status: client.status,
      createdAt: client.createdAt,
      workspace: client.ownedOrganization
        ? {
            id: client.ownedOrganization.id,
            name: client.ownedOrganization.name,
            status: client.ownedOrganization.status,
            createdAt: client.ownedOrganization.createdAt,
            datasets: client.ownedOrganization._count.datasets,
            members: Math.max(client.ownedOrganization._count.memberships - 1, 0),
          }
        : null,
    })),
    page: filters.page,
    pageSize: filters.pageSize,
    total,
    pages: Math.ceil(total / filters.pageSize),
  };
}

export async function getPlatformClientDetails(id: string) {
  const client = await prisma.user.findFirst({
    where: {
      id,
      platformRole: "NONE",
      ownedOrganization: { isNot: null },
    },
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      ownedOrganization: {
        select: {
          id: true,
          name: true,
          status: true,
          createdAt: true,
          memberships: {
            where: { role: "ANALYST" },
            select: {
              id: true,
              status: true,
              createdAt: true,
              user: { select: { id: true, name: true, email: true, status: true } },
            },
          },
          datasets: {
            orderBy: { uploadedAt: "desc" },
            select: {
              id: true,
              name: true,
              status: true,
              originalFileName: true,
              fileType: true,
              uploadedAt: true,
              analyses: {
                orderBy: { createdAt: "desc" },
                select: {
                  id: true,
                  name: true,
                  analysisType: true,
                  status: true,
                  createdAt: true,
                  completedAt: true,
                  reports: {
                    select: {
                      id: true,
                      title: true,
                      reportType: true,
                      status: true,
                      createdAt: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
  if (!client) throw new ApiRequestError("Client not found", 404);
  return client;
}

export async function updatePlatformUserStatus(
  id: string,
  status: "ACTIVE" | "SUSPENDED",
  actorId: string,
  clientOnly = false
) {
  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, platformRole: true, status: true },
  });
  if (!target) throw new ApiRequestError("User not found", 404);
  if (target.platformRole === "SUPER_ADMIN") {
    throw new ApiRequestError("Super Admin accounts cannot be changed here", 403);
  }
  if (
    clientOnly &&
    !(await prisma.user.findFirst({
      where: { id, ownedOrganization: { isNot: null } },
      select: { id: true },
    }))
  ) {
    throw new ApiRequestError("Client not found", 404);
  }

  return prisma.$transaction(async (transaction) => {
    const updated = await transaction.user.updateMany({
      where: {
        id,
        platformRole: "NONE",
        ...(clientOnly ? { ownedOrganization: { isNot: null } } : {}),
      },
      data: { status },
    });
    if (updated.count !== 1) {
      throw new ApiRequestError(clientOnly ? "Client not found" : "User not found", 404);
    }
    const user = await transaction.user.findUniqueOrThrow({
      where: { id },
      select: { id: true, name: true, email: true, status: true },
    });
    await transaction.auditLog.create({
      data: {
        userId: actorId,
        action: "USER_STATUS_UPDATED",
        entityType: "User",
        entityId: id,
        details: { previousStatus: target.status, status },
      },
    });
    return user;
  });
}

export async function getPlatformUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      platformRole: true,
      status: true,
      createdAt: true,
      ownedOrganization: { select: { name: true } },
      memberships: {
        where: { role: "ANALYST" },
        select: {
          role: true,
          status: true,
          organization: { select: { name: true } },
        },
      },
    },
  });

  return users.map((user) => {
    const role =
      user.platformRole === "SUPER_ADMIN"
        ? "SUPER_ADMIN"
        : user.memberships.some((item) => item.role === "ANALYST")
          ? "ANALYST"
          : user.ownedOrganization
            ? "CLIENT"
            : "Unknown";
    const organization = [...new Set(user.memberships.map((item) => item.organization.name))].join(", ") ||
      user.ownedOrganization?.name ||
      "Platform";
    return {
      id: user.id,
      name: user.name,
      fullName: user.name,
      email: user.email,
      role,
      organization,
      status: user.status,
      createdAt: user.createdAt.toLocaleDateString(),
    };
  });
}

export async function getPlatformUsersPage(filters: {
  page: number;
  pageSize: number;
  search?: string;
  role?: "SUPER_ADMIN" | "CLIENT" | "ANALYST";
  status?: "ACTIVE" | "SUSPENDED";
}) {
  const where: Prisma.UserWhereInput = {};
  if (filters.status) where.status = filters.status;
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { email: { contains: filters.search, mode: "insensitive" } },
    ];
  }
  if (filters.role === "SUPER_ADMIN") {
    where.platformRole = "SUPER_ADMIN";
  } else if (filters.role === "CLIENT") {
    where.platformRole = "NONE";
    where.ownedOrganization = { isNot: null };
  } else if (filters.role === "ANALYST") {
    where.platformRole = "NONE";
    where.memberships = { some: { role: "ANALYST" } };
  }

  const [total, users] = await prisma.$transaction([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
      select: {
        id: true,
        name: true,
        email: true,
        platformRole: true,
        status: true,
        createdAt: true,
        ownedOrganization: { select: { id: true, name: true } },
        memberships: {
          where: { role: "ANALYST" },
          select: {
            role: true,
            organization: { select: { id: true, name: true } },
          },
        },
      },
    }),
  ]);
  return {
    items: users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.platformRole === "SUPER_ADMIN"
        ? "SUPER_ADMIN"
        : user.ownedOrganization
          ? "CLIENT"
          : user.memberships.some((membership) => membership.role === "ANALYST")
            ? "ANALYST"
            : "Unknown",
      status: user.status,
      workspaces: user.memberships.map((membership) => ({
        id: membership.organization.id,
        name: membership.organization.name,
        role: membership.role,
      })).concat(user.ownedOrganization ? [{
        id: user.ownedOrganization.id,
        name: user.ownedOrganization.name,
        role: "CLIENT",
      }] : []),
      createdAt: user.createdAt,
    })),
    page: filters.page,
    pageSize: filters.pageSize,
    total,
    pages: Math.ceil(total / filters.pageSize),
  };
}

export async function getPlatformUserDetails(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      platformRole: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      ownedOrganization: {
        select: { id: true, name: true, status: true, createdAt: true },
      },
      memberships: {
        where: { role: "ANALYST" },
        select: {
          id: true,
          role: true,
          status: true,
          createdAt: true,
          organization: { select: { id: true, name: true, status: true } },
        },
      },
    },
  });
  if (!user) throw new ApiRequestError("User not found", 404);
  return user;
}

export async function getPlatformInvitations() {
  const now = new Date();
  const invitations = await prisma.invitation.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
      expiresAt: true,
      acceptedAt: true,
      status: true,
      organization: { select: { name: true } },
      invitedBy: { select: { name: true } },
    },
  });

  return invitations.map((invitation) => ({
    id: invitation.id,
    email: invitation.email,
    organization: invitation.organization.name,
    role: invitation.role === "ANALYST" ? "ANALYST" : "CLIENT",
    invitedBy: invitation.invitedBy.name,
    status: invitation.acceptedAt
      ? "Accepted"
      : invitation.status === "REVOKED"
        ? "Revoked"
        : invitation.expiresAt <= now
          ? "Expired"
          : "Pending",
    createdAt: invitation.createdAt.toLocaleDateString(),
    expiresAt: invitation.expiresAt.toLocaleDateString(),
  }));
}

export async function getPlatformInvitationsPage(filters: {
  page: number;
  pageSize: number;
  search?: string;
  role?: "CLIENT" | "ANALYST";
  status?: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
}) {
  const now = new Date();
  const where: Prisma.InvitationWhereInput = {};
  if (filters.role) where.role = filters.role;
  if (filters.search) {
    where.OR = [
      { email: { contains: filters.search, mode: "insensitive" } },
      { organization: { is: { name: { contains: filters.search, mode: "insensitive" } } } },
    ];
  }
  if (filters.status === "ACCEPTED") {
    where.acceptedAt = { not: null };
  } else if (filters.status === "EXPIRED") {
    where.acceptedAt = null;
    where.status = "PENDING";
    where.expiresAt = { lte: now };
  } else if (filters.status === "REVOKED") {
    where.status = "REVOKED";
  } else if (filters.status === "PENDING") {
    where.acceptedAt = null;
    where.status = "PENDING";
    where.expiresAt = { gt: now };
  }

  const [total, invitations] = await prisma.$transaction([
    prisma.invitation.count({ where }),
    prisma.invitation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        expiresAt: true,
        acceptedAt: true,
        organization: { select: { id: true, name: true } },
        invitedBy: { select: { id: true, name: true } },
      },
    }),
  ]);

  return {
    items: invitations.map((invitation) => ({
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      organization: invitation.organization,
      invitedBy: invitation.invitedBy,
      status: invitation.acceptedAt
        ? "ACCEPTED"
        : invitation.status === "REVOKED"
          ? "REVOKED"
          : invitation.expiresAt <= now
            ? "EXPIRED"
            : invitation.status,
      createdAt: invitation.createdAt,
      expiresAt: invitation.expiresAt,
    })),
    page: filters.page,
    pageSize: filters.pageSize,
    total,
    pages: Math.ceil(total / filters.pageSize),
  };
}

export async function getPlatformInvitationDetails(id: string) {
  const invitation = await prisma.invitation.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      expiresAt: true,
      acceptedAt: true,
      organization: { select: { id: true, name: true } },
      invitedBy: { select: { id: true, name: true, email: true } },
    },
  });
  if (!invitation) throw new ApiRequestError("Invitation not found", 404);
  return {
    ...invitation,
    status: invitation.acceptedAt
      ? "ACCEPTED"
      : invitation.status === "REVOKED"
        ? "REVOKED"
        : invitation.expiresAt <= new Date()
          ? "EXPIRED"
          : invitation.status,
  };
}

export async function getPlatformDatasets() {
  const datasets = await prisma.dataset.findMany({
    orderBy: { uploadedAt: "desc" },
    select: {
      id: true,
      name: true,
      fileType: true,
      rowCount: true,
      status: true,
      uploadedAt: true,
      organization: { select: { name: true } },
      uploadedBy: { select: { name: true } },
    },
  });

  return datasets.map((dataset) => ({
    id: dataset.id,
    name: dataset.name,
    organization: dataset.organization.name,
    uploadedBy: dataset.uploadedBy.name,
    format: dataset.fileType,
    rows: dataset.rowCount === null ? "Not recorded" : dataset.rowCount.toLocaleString(),
    status:
      dataset.status === "READY"
        ? "Completed"
        : dataset.status === "UPLOADED"
          ? "Uploaded"
          : dataset.status === "PROCESSING"
            ? "Processing"
            : "Failed",
    createdAt: dataset.uploadedAt.toLocaleString(),
  }));
}

export async function getPlatformDatasetDetails(id: string) {
  const dataset = await prisma.dataset.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      originalFileName: true,
      fileType: true,
      fileSize: true,
      storageKey: true,
      rowCount: true,
      columnCount: true,
      status: true,
      qualitySummary: true,
      uploadedAt: true,
      updatedAt: true,
      organization: { select: { id: true, name: true } },
      uploadedBy: { select: { id: true, name: true, email: true } },
      columns: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          name: true,
          dataType: true,
          inferredType: true,
          mappedField: true,
          nullable: true,
          position: true,
          missingCount: true,
          uniqueCount: true,
          metadata: true,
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
      analyses: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          analysisType: true,
          status: true,
          createdAt: true,
          user: { select: { id: true, name: true, email: true } },
        },
      },
    },
  });
  if (!dataset) throw new ApiRequestError("Dataset not found", 404);
  return { ...dataset, fileSize: dataset.fileSize.toString() };
}

export async function getPlatformAnalyses() {
  const analyses = await prisma.analysis.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      analysisType: true,
      status: true,
      createdAt: true,
      completedAt: true,
      user: { select: { name: true } },
      dataset: {
        select: {
          name: true,
          organization: { select: { name: true } },
        },
      },
    },
  });

  return analyses.map((analysis) => ({
    id: analysis.id,
    name: analysis.name,
    organization: analysis.dataset.organization.name,
    createdBy: analysis.user.name,
    type: analysis.analysisType,
    analysisType: analysis.analysisType,
    status:
      analysis.status === "PENDING"
        ? "Pending"
        : analysis.status === "PROCESSING"
          ? "Processing"
          : analysis.status === "COMPLETED"
            ? "Completed"
            : analysis.status === "NEEDS_REVIEW"
              ? "Needs review"
              : "Failed",
    createdAt: analysis.createdAt.toLocaleString(),
    completedAt: analysis.completedAt?.toLocaleString() ?? "—",
  }));
}

export async function getPlatformAnalysisDetails(id: string) {
  const analysis = await prisma.analysis.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      analysisType: true,
      status: true,
      createdAt: true,
      completedAt: true,
      updatedAt: true,
      user: { select: { id: true, name: true, email: true } },
      dataset: {
        select: {
          id: true,
          name: true,
          organization: { select: { id: true, name: true } },
        },
      },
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
      reports: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          reportType: true,
          status: true,
          content: true,
          createdAt: true,
        },
      },
    },
  });
  if (!analysis) throw new ApiRequestError("Analysis not found", 404);
  return analysis;
}

export async function getPlatformReports() {
  const reports = await prisma.report.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      reportType: true,
      status: true,
      createdAt: true,
      analysis: {
        select: {
          name: true,
          user: { select: { name: true } },
          dataset: {
            select: {
              organization: { select: { name: true } },
            },
          },
        },
      },
    },
  });

  return reports.map((report) => ({
    id: report.id,
    name: report.title,
    organization: report.analysis.dataset.organization.name,
    analysis: report.analysis.name,
    createdBy: report.analysis.user.name,
    type: report.reportType,
    generatedBy: "Not tracked",
    status: report.status === "COMPLETED"
      ? "Completed"
      : report.status === "PENDING"
        ? "Pending"
        : "Failed",
    createdAt: report.createdAt.toLocaleString(),
  }));
}

export async function getPlatformReportDetails(id: string) {
  const report = await prisma.report.findUnique({
    where: { id },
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
          analysisType: true,
          status: true,
          user: { select: { id: true, name: true, email: true } },
          dataset: {
            select: {
              id: true,
              name: true,
              organization: { select: { id: true, name: true } },
            },
          },
        },
      },
    },
  });
  if (!report) throw new ApiRequestError("Report not found", 404);
  return report;
}

export async function getPlatformActivity() {
  return safeAuditRows(200);
}

export async function getPlatformAuditLogs(filters: {
  page: number;
  pageSize: number;
  search?: string;
  actorId?: string;
  action?: string;
  resourceType?: string;
  from?: string;
  to?: string;
}) {
  const where: Prisma.AuditLogWhereInput = {};
  if (filters.actorId) where.userId = filters.actorId;
  if (filters.action) where.action = { contains: filters.action, mode: "insensitive" };
  if (filters.resourceType) {
    where.entityType = { contains: filters.resourceType, mode: "insensitive" };
  }
  if (filters.from || filters.to) {
    where.createdAt = {
      ...(filters.from ? { gte: new Date(filters.from) } : {}),
      ...(filters.to ? { lte: new Date(filters.to) } : {}),
    };
  }
  if (filters.search) {
    where.OR = [
      { action: { contains: filters.search, mode: "insensitive" } },
      { entityType: { contains: filters.search, mode: "insensitive" } },
      { entityId: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const [total, logs] = await prisma.$transaction([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
      select: {
        id: true,
        action: true,
        entityType: true,
        entityId: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            platformRole: true,
            memberships: {
              where: { status: "ACTIVE" },
              select: { role: true },
            },
          },
        },
        organization: { select: { id: true, name: true } },
      },
    }),
  ]);

  return {
    items: logs.map((log) => ({
      id: log.id,
      timestamp: log.createdAt,
      actor: log.user,
      role: log.user?.platformRole === "SUPER_ADMIN"
        ? "SUPER_ADMIN"
        : log.user?.memberships.some((membership) => membership.role === "CLIENT")
          ? "CLIENT"
          : log.user?.memberships.some((membership) => membership.role === "ANALYST")
            ? "ANALYST"
            : "Unknown",
      organization: log.organization,
      action: log.action,
      resource: { type: log.entityType, id: log.entityId },
    })),
    page: filters.page,
    pageSize: filters.pageSize,
    total,
    pages: Math.ceil(total / filters.pageSize),
  };
}
