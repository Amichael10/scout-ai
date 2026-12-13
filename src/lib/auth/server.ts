import { createNeonAuth } from "@neon/auth/next/server";

export function isNeonAuthConfigured(): boolean {
  return Boolean(
    process.env.NEON_AUTH_BASE_URL?.trim() && process.env.NEON_AUTH_COOKIE_SECRET?.trim()
  );
}

export const auth = createNeonAuth({
  baseUrl:
    process.env.NEON_AUTH_BASE_URL?.trim() ||
    "https://placeholder.neonauth.aws.neon.tech/neondb/auth",
  cookies: {
    secret:
      process.env.NEON_AUTH_COOKIE_SECRET?.trim() ||
      "scout-ai-dev-fallback-cookie-secret-32chars",
  },
});
