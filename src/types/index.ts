import type {
  User,
  Membership,
  Organization,
  PlatformRole,
  MembershipRole,
} from "@/generated/prisma";

// ─── Safe user profile (never contains passwordHash) ─────────────────────────

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  platformRole: PlatformRole;
  createdAt: Date;
}

// ─── Authenticated user context returned from /api/v1/auth/me ────────────────

export interface UserMeResponse {
  user: SafeUser;
  activeOrganizationId?: string;
  activeOrganizationName?: string;
  membershipRole?: MembershipRole;
  membershipId?: string;
}

// ─── Invitation detail (safe, without tokenHash) ─────────────────────────────

export interface InvitationDetail {
  id: string;
  email: string;
  role: "CLIENT" | "ANALYST";
  organizationId: string;
  organizationName: string;
  expiresAt: Date;
  isExpired: boolean;
  isAccepted: boolean;
}

// ─── API response envelope ────────────────────────────────────────────────────

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  errors?: Record<string, string[]>;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// ─── Auth result (returned internally from services) ─────────────────────────

export interface AuthResult {
  user: User & {
    memberships: (Membership & { organization: Organization })[];
  };
  membershipId?: string;
  organizationId?: string;
  membershipRole?: MembershipRole;
  redirectTo: string;
}
