import "server-only";

interface PasswordResetDelivery {
  resetUrl?: string;
}

export async function deliverPasswordResetEmail(
  email: string,
  token: string
): Promise<PasswordResetDelivery> {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "");

  if (process.env.NODE_ENV === "development") {
    return {
      resetUrl: `${baseUrl}/reset-password/${encodeURIComponent(token)}`,
    };
  }

  if (!process.env.PASSWORD_RESET_EMAIL_PROVIDER) {
    return {};
  }

  const providerUrl = process.env.PASSWORD_RESET_EMAIL_PROVIDER;
  if (!providerUrl.startsWith("https://")) {
    throw new Error("PASSWORD_RESET_EMAIL_PROVIDER must use HTTPS in production.");
  }
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_APP_URL is required for password reset email delivery.");
  }

  const response = await fetch(providerUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      to: email,
      resetUrl: `${baseUrl}/reset-password/${encodeURIComponent(token)}`,
    }),
  });

  if (!response.ok) {
    throw new Error(`Password reset email provider returned ${response.status}.`);
  }

  return {};
}
