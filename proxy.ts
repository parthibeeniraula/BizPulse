import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyJwt } from "@/lib/auth/jwt";
import { SESSION_COOKIE_NAME } from "@/lib/cookies";

// ─── Route definitions ────────────────────────────────────────────────────────

const PROTECTED_ROUTES = [
  { prefix: "/platform", requiredPlatformRole: "SUPER_ADMIN" as const, fallback: "/platform/dashboard" },
  { prefix: "/analyst", requiredMembershipRole: "ANALYST" as const, fallback: "/analyst/dashboard" },
  { prefix: "/client", requiredMembershipRole: "CLIENT" as const, fallback: "/client/dashboard" },
];

const AUTH_ROUTES = ["/login", "/register"];
const INVITE_PREFIX = "/invite";

// ─── Proxy function ───────────────────────────────────────────────────────────

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes, static assets, and Next.js internals
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/public/")
  ) {
    return NextResponse.next();
  }

  // Read session cookie
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const payload = token ? await verifyJwt(token) : null;

  const isAuthenticated = !!payload;

  // ── Authenticated users on /login or /register → redirect to dashboard ────
  if (isAuthenticated && payload && AUTH_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"))) {
    const dashboard = getDashboard(payload.platformRole, payload.membershipRole);
    return NextResponse.redirect(new URL(dashboard, request.url));
  }

  // ── /invite/* — allow unauthenticated access ──────────────────────────────
  if (pathname.startsWith(INVITE_PREFIX)) {
    return NextResponse.next();
  }

  // ── Protected role routes ──────────────────────────────────────────────────
  for (const route of PROTECTED_ROUTES) {
    if (!pathname.startsWith(route.prefix)) continue;

    // Not authenticated → login
    if (!isAuthenticated || !payload) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Check platform role requirement
    if ("requiredPlatformRole" in route) {
      if (payload.platformRole !== route.requiredPlatformRole) {
        const dashboard = getDashboard(payload.platformRole, payload.membershipRole);
        return NextResponse.redirect(new URL(dashboard, request.url));
      }
      return NextResponse.next();
    }

    // Check membership role requirement
    if ("requiredMembershipRole" in route) {
      if (payload.platformRole === "SUPER_ADMIN") {
        // SUPER_ADMIN trying to access org dashboard → send to platform dashboard
        return NextResponse.redirect(new URL("/platform/dashboard", request.url));
      }
      if (payload.membershipRole !== route.requiredMembershipRole) {
        const dashboard = getDashboard(payload.platformRole, payload.membershipRole);
        return NextResponse.redirect(new URL(dashboard, request.url));
      }
      return NextResponse.next();
    }
  }

  return NextResponse.next();
}

// ─── Helper ───────────────────────────────────────────────────────────────────

function getDashboard(
  platformRole?: string,
  membershipRole?: string
): string {
  if (platformRole === "SUPER_ADMIN") return "/platform/dashboard";
  if (membershipRole === "ANALYST") return "/analyst/dashboard";
  if (membershipRole === "CLIENT") return "/client/dashboard";
  return "/login";
}

// ─── Matcher ──────────────────────────────────────────────────────────────────

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)",
  ],
};
