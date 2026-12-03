import "server-only";
import { cookies } from "next/headers";
import { JWT_EXPIRY_SECONDS } from "@/lib/auth/jwt";

export const SESSION_COOKIE_NAME = "bp_session";

/**
 * Set the JWT session cookie.
 * httpOnly, SameSite=Lax, Secure in production.
 */
export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: JWT_EXPIRY_SECONDS,
  });
}

/**
 * Clear the session cookie on logout.
 */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Read the raw JWT value from the session cookie (server components / route handlers).
 */
export async function getSessionToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value;
}
