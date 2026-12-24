import { API_BASE_URL } from "@/lib/api/config";
import { clearTokens, getTokens, setTokens } from "@/lib/api/auth-token";
import { userFacingError } from "@/lib/errors";

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }

  get code(): string | undefined {
    const obj = this.body as Record<string, unknown> | null;
    return typeof obj?.code === "string" ? obj.code : undefined;
  }
}

type ApiFetchOptions = Omit<RequestInit, "body" | "signal"> & {
  body?: unknown;
  token?: string | null;
  /** Skip Authorization header */
  public?: boolean;
  /** Abort the request after this many ms (default 25s). */
  timeoutMs?: number;
  /** Extra attempts after transient network / 5xx / 429 failures. */
  retries?: number;
};

type SessionEvent = "expired" | "suspended";
const sessionListeners = new Set<(event: SessionEvent) => void>();

/** Notified when the stored session can no longer be used (refresh failed or account suspended). */
export function onSessionEvent(listener: (event: SessionEvent) => void): () => void {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}

function emitSessionEvent(event: SessionEvent) {
  sessionListeners.forEach((l) => l(event));
}

function buildUrl(path: string): string {
  return path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

let refreshInFlight: Promise<string | null> | null = null;

/** Exchanges the stored refresh token for a new access token. Single-flight. */
export function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    const { refreshToken } = await getTokens();
    if (!refreshToken || !API_BASE_URL) return null;
    try {
      const res = await fetch(buildUrl("/api/auth/refresh"), {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      const parsed = (await parseBody(res)) as Record<string, unknown> | null;
      if (res.status === 403) {
        await clearTokens();
        emitSessionEvent("suspended");
        return null;
      }
      if (!res.ok || typeof parsed?.accessToken !== "string") {
        await clearTokens();
        emitSessionEvent("expired");
        return null;
      }
      await setTokens({
        accessToken: parsed.accessToken,
        refreshToken:
          typeof parsed.refreshToken === "string" ? parsed.refreshToken : refreshToken,
        expiresAt: typeof parsed.expiresAt === "number" ? parsed.expiresAt : null,
      });
      return parsed.accessToken;
    } catch {
      // Network failure: keep tokens so the next request can retry.
      return null;
    }
  })().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function resolveAccessToken(): Promise<string | null> {
  const { accessToken, refreshToken, expiresAt } = await getTokens();
  const nowSec = Math.floor(Date.now() / 1000);
  if (accessToken && refreshToken && expiresAt && expiresAt - nowSec < 60) {
    return (await refreshAccessToken()) ?? accessToken;
  }
  return accessToken;
}

const DEFAULT_TIMEOUT_MS = 25_000;

/** RN `FormData` is not always `instanceof FormData` (Hermes / Expo Go). */
function isFormDataBody(body: unknown): body is FormData {
  if (body == null || typeof body !== "object") return false;
  if (typeof FormData !== "undefined" && body instanceof FormData) return true;
  return typeof (body as FormData).append === "function" && "_parts" in body;
}

function isTransientStatus(status: number): boolean {
  // Do not retry 429 — that worsens rate limits. Callers surface Retry-After instead.
  return status === 0 || status === 408 || status === 502 || status === 503 || status === 504;
}

/** Parse Retry-After as delay seconds; ignore HTTP-date values. */
function retryAfterSeconds(header: string | null): number | null {
  if (!header) return null;
  const asInt = Number.parseInt(header.trim(), 10);
  if (Number.isFinite(asInt) && String(asInt) === header.trim() && asInt >= 0) {
    return asInt;
  }
  return null;
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError("API base URL is not configured", 0);
  }

  const {
    body,
    token,
    public: isPublic,
    headers: initHeaders,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    retries = 0,
    ...rest
  } = options;
  const url = buildUrl(path);

  const send = async (accessToken: string | null) => {
    const headers: Record<string, string> = {
      Accept: "application/json",
      ...(initHeaders as Record<string, string> | undefined),
    };
    if (body !== undefined && !isFormDataBody(body)) {
      headers["Content-Type"] = "application/json";
    }
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer =
      controller && timeoutMs > 0
        ? setTimeout(() => controller.abort(), timeoutMs)
        : null;
    try {
      return await fetch(url, {
        ...rest,
        signal: controller?.signal,
        headers,
        body:
          body === undefined
            ? undefined
            : isFormDataBody(body)
              ? body
              : JSON.stringify(body),
      });
    } catch (e) {
      if (__DEV__) {
        console.error(`[API fetch] ${rest.method ?? "GET"} ${url}`, e);
      }
      throw e;
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  const attempt = async (): Promise<T> => {
    let accessToken = isPublic ? null : (token ?? (await resolveAccessToken()));
    let res: Response;
    try {
      res = await send(accessToken);
    } catch (e) {
      const aborted =
        (e instanceof Error && e.name === "AbortError") ||
        (typeof DOMException !== "undefined" && e instanceof DOMException && e.name === "AbortError");
      if (aborted) {
        throw new ApiError("Request timed out. Please try again.", 408);
      }
      throw new ApiError("You appear to be offline. Check your connection and try again.", 0);
    }

    if (res.status === 401 && accessToken && token == null) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        accessToken = refreshed;
        res = await send(refreshed);
      }
    }

    const parsed = await parseBody(res);

    if (!res.ok) {
      const obj =
        typeof parsed === "object" && parsed !== null
          ? (parsed as Record<string, unknown>)
          : null;
      let message =
        (typeof obj?.error === "string" && obj.error) ||
        (typeof obj?.message === "string" && obj.message) ||
        `Request failed (${res.status})`;

      if (res.status === 429) {
        const retry = retryAfterSeconds(res.headers.get("retry-after"));
        message = retry != null
          ? `Too many attempts. Try again in ${retry} seconds.`
          : "Too many attempts. Please wait a moment and try again.";
      }
      if (res.status === 403 && !isPublic && /suspend/i.test(message)) {
        emitSessionEvent("suspended");
      }

      if (__DEV__) {
        console.error(`[API ${res.status}] ${options.method ?? "GET"} ${url}`, parsed);
      }

      throw new ApiError(message, res.status, parsed);
    }

    return parsed as T;
  };

  let lastError: unknown;
  const maxAttempts = Math.max(0, retries) + 1;
  for (let i = 0; i < maxAttempts; i++) {
    try {
      return await attempt();
    } catch (e) {
      lastError = e;
      const status = e instanceof ApiError ? e.status : 0;
      const canRetry = i < maxAttempts - 1 && isTransientStatus(status);
      if (!canRetry) throw e;
      await sleep(400 * (i + 1));
    }
  }
  throw lastError;
}

/** User-facing message for any thrown value (sanitized). */
export function errorMessage(e: unknown, fallback = "Something went wrong. Please try again."): string {
  return userFacingError(e, fallback);
}
