import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

import { ApiError, apiFetch } from "@/lib/api/client";
import { userFacingError } from "@/lib/errors";
import { clearTokens, setTokens } from "@/lib/api/auth-token";
import { API_BASE_URL } from "@/lib/api/config";
import type { AccountStatus, DealerAccessStatus, DealerKyc, ListerStatus, UserRole } from "@/data/types";

export interface AuthMeResponse {
  id: string;
  email: string;
  name: string;
  phone?: string;
  countryCode?: string | null;
  mobileVerified?: boolean;
  mobileVerifiedAt?: string | null;
  bio?: string;
  city?: string;
  cityId?: string | null;
  avatarUrl?: string | null;
  role: UserRole | "admin";
  status: AccountStatus;
  dealerAccess?: DealerAccessStatus;
  listingStatus?: ListerStatus;
  listingVerifiedAt?: string | null;
  directoryProfileId?: string;
  kyc?: DealerKyc;
  joinedDate?: string;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
  /** BFF sometimes nests listing fields under `profile`. */
  profile?: {
    listingStatus?: ListerStatus;
    listingVerifiedAt?: string | null;
    avatar?: string | null;
    phone?: string;
    countryCode?: string | null;
    mobileVerified?: boolean;
    mobileVerifiedAt?: string | null;
    city?: string;
    cityId?: string | null;
    bio?: string;
  } | null;
}

export interface AuthLoginResponse extends AuthMeResponse {
  accessToken: string;
}

/** Lift nested BFF `profile` fields onto the flat shape the app expects. */
export function normalizeAuthUser<T extends AuthMeResponse>(res: T): T {
  const profile = res.profile;
  if (!profile || typeof profile !== "object") return res;
  return {
    ...res,
    phone: res.phone ?? profile.phone,
    countryCode: res.countryCode ?? profile.countryCode,
    mobileVerified: res.mobileVerified ?? profile.mobileVerified,
    mobileVerifiedAt: res.mobileVerifiedAt ?? profile.mobileVerifiedAt,
    bio: res.bio ?? profile.bio,
    city: res.city ?? profile.city,
    cityId: res.cityId ?? profile.cityId,
    avatarUrl: res.avatarUrl ?? profile.avatar ?? null,
    listingStatus: res.listingStatus ?? profile.listingStatus,
    listingVerifiedAt: res.listingVerifiedAt ?? profile.listingVerifiedAt,
  };
}

async function storeSessionTokens(res: AuthMeResponse) {
  if (!res.accessToken) {
    throw new ApiError("Sign-in did not return a session. Please try again.", 502);
  }
  await setTokens({
    accessToken: res.accessToken,
    refreshToken: res.refreshToken ?? null,
    expiresAt: res.expiresAt ?? null,
  });
}

export async function apiLogin(email: string, password: string): Promise<AuthLoginResponse> {
  const res = normalizeAuthUser(
    await apiFetch<AuthLoginResponse>("/api/auth/login", {
      method: "POST",
      body: { email, password },
      public: true,
      // Never retry credential POSTs — a timed-out success can lock out or duplicate sessions.
      timeoutMs: 20_000,
    }),
  );
  await storeSessionTokens(res);
  return res;
}

export async function apiSignup(input: {
  email: string;
  password: string;
  name: string;
  /** Matches web: dealer signup promotes profile.role to broker via BFF. */
  intent?: "user" | "dealer";
  countryCode?: string;
  mobileNumber?: string;
  mobileClaimToken?: string;
  cityId?: string;
}): Promise<AuthLoginResponse | { status: "confirm_email"; email: string; message: string }> {
  const res = await apiFetch<
    AuthLoginResponse | { status: "confirm_email"; email: string; message: string }
  >("/api/auth/signup", {
    method: "POST",
    body: {
      email: input.email,
      password: input.password,
      name: input.name,
      intent: input.intent === "dealer" ? "dealer" : "user",
      ...(input.countryCode ? { countryCode: input.countryCode } : {}),
      ...(input.mobileNumber ? { mobileNumber: input.mobileNumber } : {}),
      ...(input.mobileClaimToken ? { mobileClaimToken: input.mobileClaimToken } : {}),
      ...(input.cityId ? { cityId: input.cityId } : {}),
    },
    public: true,
    // Signup is not idempotent — do not retry after timeout/5xx.
    timeoutMs: 25_000,
  });
  if ("status" in res && res.status === "confirm_email") {
    return res;
  }
  const session = normalizeAuthUser(res as AuthLoginResponse);
  await storeSessionTokens(session);
  return session;
}

export async function apiMe(): Promise<AuthMeResponse> {
  return normalizeAuthUser(await apiFetch<AuthMeResponse>("/api/auth/me", { retries: 1 }));
}

export async function apiLogout(): Promise<void> {
  try {
    await apiFetch("/api/auth/logout", { method: "POST" });
  } finally {
    await clearTokens();
  }
}

export async function apiUpdatePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  await apiFetch("/api/auth/update-password", {
    method: "POST",
    body: { currentPassword: input.currentPassword, password: input.newPassword },
  });
}

export async function apiForgotPassword(email: string): Promise<void> {
  await apiFetch("/api/auth/forgot-password", {
    method: "POST",
    body: { email: email.trim().toLowerCase() },
    public: true,
  });
}

export async function apiUpdateMe(body: {
  name?: string;
  phone?: string;
  bio?: string;
  city?: string;
  cityId?: string | null;
  avatarUrl?: string | null;
}): Promise<AuthMeResponse> {
  return normalizeAuthUser(
    await apiFetch<AuthMeResponse>("/api/auth/me", { method: "PATCH", body }),
  );
}

export type GoogleSignInResult =
  | { ok: true; me: AuthMeResponse }
  | { ok: false; cancelled?: boolean; message: string };

/**
 * Google OAuth via the web BFF: the browser completes Supabase OAuth on the web origin,
 * then `/auth/mobile/complete` redirects back to the app with tokens in the URL fragment.
 */
export async function apiGoogleSignIn(): Promise<GoogleSignInResult> {
  if (!API_BASE_URL) return { ok: false, message: "Google sign-in isn't available in offline preview." };
  const returnUrl = Linking.createURL("auth/callback");
  const startUrl = `${API_BASE_URL}/auth/mobile?redirect=${encodeURIComponent(returnUrl)}`;

  const result = await WebBrowser.openAuthSessionAsync(startUrl, returnUrl);
  if (result.type !== "success") {
    return { ok: false, cancelled: true, message: "Google sign-in was cancelled." };
  }

  const [, fragment = ""] = result.url.split("#");
  const [, query = ""] = result.url.split("#")[0].split("?");
  const hash = new URLSearchParams(fragment);
  const search = new URLSearchParams(query);
  const error = search.get("error") || hash.get("error");
  const accessToken = hash.get("access_token");
  if (error || !accessToken) {
    return { ok: false, message: "Google sign-in could not be completed. Please try again." };
  }
  const expiresAt = Number(hash.get("expires_at"));
  await setTokens({
    accessToken,
    refreshToken: hash.get("refresh_token"),
    expiresAt: Number.isFinite(expiresAt) ? expiresAt : null,
  });
  try {
    const me = await apiMe();
    return { ok: true, me };
  } catch (e) {
    await clearTokens();
    return {
      ok: false,
      message: userFacingError(e, "Could not load your account."),
    };
  }
}
