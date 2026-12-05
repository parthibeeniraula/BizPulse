import { runWorkspaceReadApi } from "@/lib/api/responses";
import { getClientDatasetsPage } from "@/services/client/client-dashboard.service";
import { clientDatasetQuerySchema } from "@/lib/validation/schemas";
import path from "path";
import { randomUUID } from "crypto";
import { runClientApi } from "@/lib/api/responses";
import { ApiRequestError } from "@/lib/api/errors";
import { prisma } from "@/lib/db/prisma";
import { storage } from "@/lib/storage";
import { notifyWorkspaceAndPlatform } from "@/services/notifications/notifications.service";

export async function POST(request: Request) {
  return runClientApi("POST /api/v1/client/datasets", "Failed to upload dataset", async ({ user, membership }) => {
    const file = (await request.formData()).get("file");
    if (!(file instanceof File) || file.size === 0) throw new ApiRequestError("Choose a file", 400);
    if (file.size > 5 * 1024 * 1024) throw new ApiRequestError("Maximum size is 5 MB", 400);
    const ext = path.extname(file.name).toLowerCase();
    if (![".csv", ".xlsx"].includes(ext)) throw new ApiRequestError("Only CSV or XLSX files", 400);

    const organizationId = membership.organizationId;
    const storageKey = `datasets/${organizationId}/${randomUUID()}${ext}`;
    await storage.save(storageKey, Buffer.from(await file.arrayBuffer()));

    try {
      return await prisma.$transaction(async (tx) => {
        const dataset = await tx.dataset.create({
          data: {
            organizationId, uploadedById: user.id, storageKey,
            name: path.basename(file.name, path.extname(file.name)),
            originalFileName: file.name,
            fileType: ext.slice(1).toUpperCase(),
            fileSize: BigInt(file.size),
          },
          select: { id: true, name: true, status: true },
        });
        await tx.auditLog.create({
          data: { organizationId, userId: user.id, action: "DATASET_UPLOADED", entityType: "Dataset", entityId: dataset.id },
        });
        await notifyWorkspaceAndPlatform(tx, organizationId, {
          type: "DATASET", title: "Dataset uploaded", message: `${dataset.name} was uploaded.`,
        });
        return dataset;
      });
    } catch (error) {
      await storage.remove(storageKey);
      throw error;
    }
  });
}
export async function GET(request: Request) {
  return runWorkspaceReadApi(
    "GET /api/v1/client/datasets",
    "Failed to list datasets",
    ({ membership }) =>
      getClientDatasetsPage(
        membership.organizationId,
        clientDatasetQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams))
      )
  );
}
