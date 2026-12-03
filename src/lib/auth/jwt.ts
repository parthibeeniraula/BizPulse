import "server-only";
import { SignJWT, jwtVerify } from "jose";
import type { MembershipRole, PlatformRole } from "@/generated/prisma";

// ─── Token payload shape ──────────────────────────────────────────────────────

export interface JwtPayload {
  /** User ID */
  sub: string;
  /** Unique token identifier for future revocation support */
  jti: string;
  /** Platform role (NONE | SUPER_ADMIN) */
  platformRole: PlatformRole;
  /** Password version used to invalidate sessions after password changes */
  passwordVersion?: number;
  /** Active organisation membership ID (undefined for SUPER_ADMIN with no org) */
  membershipId?: string;
  /** Active organisation ID */
  organizationId?: string;
  /** Membership role within active organisation */
  membershipRole?: MembershipRole;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const JWT_EXPIRY_SECONDS = 7 * 24 * 60 * 60; // 7 days

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET environment variable is not set");
  return new TextEncoder().encode(secret);
}

// ─── Sign ─────────────────────────────────────────────────────────────────────

export async function signJwt(payload: JwtPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setJti(payload.jti)
    .setIssuedAt()
    .setExpirationTime(`${JWT_EXPIRY_SECONDS}s`)
    .sign(getSecret());
}

// ─── Verify ───────────────────────────────────────────────────────────────────

export async function verifyJwt(token: string): Promise<JwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
    });
    return payload as unknown as JwtPayload;
  } catch {
    return null;
  }
}

export { JWT_EXPIRY_SECONDS };
