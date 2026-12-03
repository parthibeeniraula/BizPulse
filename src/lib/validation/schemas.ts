import { z } from "zod";

// ─── Shared field rules ───────────────────────────────────────────────────────

const email = z.email("Invalid email address");
const name = z.string().min(2, "Name must be at least 2 characters").max(100);
const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long");

// ─── Register ─────────────────────────────────────────────────────────────────

export const registerSchema = z
  .object({
    fullName: name,
    organizationName: z
      .string()
      .min(2, "Business name must be at least 2 characters")
      .max(150),
    email,
    password,
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, {
      message: "You must accept the terms and conditions",
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

// ─── Login ────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.email().trim().toLowerCase().max(254),
  })
  .strict();

export { changePasswordSchema } from "@/lib/validation/change-password";
export type { ChangePasswordInput } from "@/lib/validation/change-password";

// ─── Invitation acceptance ────────────────────────────────────────────────────

export const acceptInvitationSchema = z
  .object({
    fullName: name,
    password,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;

export const clientAnalysisSchema = z.object({
  datasetId: z.string().cuid("Invalid dataset ID"),
  analysisType: z.enum([
    "Sales Analysis",
    "Financial Analysis",
    "Customer Analysis",
    "Operational Analysis",
  ]),
}).strict();

export const updateOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: "At least one organization field is required",
});

export const clientInvitationSchema = z.object({ email }).strict();
export const notificationReadSchema = z.object({ read: z.boolean() }).strict();
export const platformUserUpdateSchema = z
  .object({ status: z.enum(["ACTIVE", "SUSPENDED"]) })
  .strict();
export const platformAuditQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(25),
    search: z.string().trim().max(100).optional(),
    actorId: z.string().cuid().optional(),
    action: z.string().trim().max(100).optional(),
    resourceType: z.string().trim().max(100).optional(),
    from: z.iso.datetime().optional(),
    to: z.iso.datetime().optional(),
  })
  .strict();
export const platformUsersQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(25),
    search: z.string().trim().max(100).optional(),
    role: z.enum(["SUPER_ADMIN", "CLIENT", "ANALYST"]).optional(),
    status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
  })
  .strict();
export const platformClientsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(25),
    search: z.string().trim().max(100).optional(),
    status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
  })
  .strict();
export const platformInvitationsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(25),
    search: z.string().trim().max(100).optional(),
    role: z.enum(["CLIENT", "ANALYST"]).optional(),
    status: z.enum(["PENDING", "ACCEPTED", "EXPIRED", "REVOKED"]).optional(),
  })
  .strict();
export const clientDatasetQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(25),
    search: z.string().trim().max(100).optional(),
    status: z.enum(["UPLOADED", "PROCESSING", "READY", "FAILED"]).optional(),
  })
  .strict();
export const clientAnalysisQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(25),
    search: z.string().trim().max(100).optional(),
    status: z.enum(["PENDING", "PROCESSING", "COMPLETED", "FAILED", "NEEDS_REVIEW"]).optional(),
  })
  .strict();
export const clientReportQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(25),
    search: z.string().trim().max(100).optional(),
  })
  .strict();
