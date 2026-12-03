import { NextResponse } from "next/server";

// ─── Standard API response shapes ────────────────────────────────────────────

export function apiSuccess<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(message: string, status: number): NextResponse {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function apiValidationError(
  errors: Record<string, string[]>
): NextResponse {
  return NextResponse.json(
    { success: false, error: "Validation failed", errors },
    { status: 422 }
  );
}

// ─── Format Zod errors ────────────────────────────────────────────────────────

import type { ZodError } from "zod";

export function formatZodError(err: ZodError): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".");
    if (!result[key]) result[key] = [];
    result[key].push(issue.message);
  }
  return result;
}

// ─── cn utility (Tailwind class merging) ─────────────────────────────────────

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Determine role dashboard ─────────────────────────────────────────────────

import type { MembershipRole, PlatformRole } from "@/generated/prisma";

export function getRoleDashboard(
  platformRole: PlatformRole,
  membershipRole?: MembershipRole
): string {
  if (platformRole === "SUPER_ADMIN") return "/platform/dashboard";
  if (membershipRole === "ANALYST") return "/analyst/dashboard";
  if (membershipRole === "CLIENT") return "/client/dashboard";
  return "/login";
}
