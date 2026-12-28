"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const fallbackOrigin = (
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.BETTER_AUTH_URL ||
  "http://localhost:3000"
).replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined" ? window.location.origin : fallbackOrigin,
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

let cachedToken: { token: string; expiresAt: number } | null = null;

export function clearCachedAuthToken(): void {
  cachedToken = null;
}

/**
 * Retrieves a Better Auth JWT from /api/auth/token for authenticating
 * requests to the Express backend via `Authorization: Bearer <token>`.
 */
export async function getAuthToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  try {
    const res = await fetch("/api/auth/token", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) {
      cachedToken = null;
      return null;
    }

    const data = (await res.json()) as { token?: string };
    if (!data?.token) {
      cachedToken = null;
      return null;
    }

    // Cache token briefly (5 minutes) before refreshing
    cachedToken = {
      token: data.token,
      expiresAt: Date.now() + 5 * 60 * 1000,
    };
    return data.token;
  } catch {
    cachedToken = null;
    return null;
  }
}
