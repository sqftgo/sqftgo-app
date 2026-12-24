import { Platform } from "react-native";

import { API_BASE_URL } from "@/lib/api/config";
import { getTokens } from "@/lib/api/auth-token";
import { ApiError, apiFetch, refreshAccessToken } from "@/lib/api/client";

function parseResponseBody(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function messageFromBody(parsed: unknown, status: number): string {
  const obj = typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : null;
  return (
    (typeof obj?.error === "string" && obj.error) ||
    (typeof obj?.message === "string" && obj.message) ||
    `Request failed (${status})`
  );
}

function xhrPostForm(
  url: string,
  form: FormData,
  token: string | null,
  timeoutMs: number,
): Promise<{ status: number; parsed: unknown }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.responseType = "text";
    xhr.setRequestHeader("Accept", "application/json");
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.timeout = timeoutMs;
    xhr.onload = () => resolve({ status: xhr.status, parsed: parseResponseBody(xhr.responseText) });
    xhr.onerror = () =>
      reject(new ApiError("Unable to reach the server. Check your connection and try again.", 0));
    xhr.ontimeout = () => reject(new ApiError("Request timed out. Please try again.", 408));
    xhr.send(form);
  });
}

async function postMultipart(
  path: string,
  form: FormData,
): Promise<{ url: string }> {
  const timeoutMs = 120_000;
  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

  if (Platform.OS === "web") {
    return apiFetch<{ url: string }>(path, { method: "POST", body: form, timeoutMs });
  }

  const send = async (token: string | null) => xhrPostForm(url, form, token, timeoutMs);

  let { accessToken } = await getTokens();
  let result = await send(accessToken);
  if (result.status === 401 && accessToken) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      accessToken = refreshed;
      result = await send(refreshed);
    }
  }

  if (result.status < 200 || result.status >= 300) {
    throw new ApiError(messageFromBody(result.parsed, result.status), result.status, result.parsed);
  }

  const obj = result.parsed as { url?: string; data?: { url?: string } } | null;
  const publicUrl = obj?.url ?? obj?.data?.url;
  if (!publicUrl) throw new ApiError("Upload succeeded but no image URL was returned.", 500, result.parsed);
  return { url: publicUrl };
}

async function uploadMultipart(
  path: string,
  fields: Record<string, string>,
  file: { uri: string; fileName: string; mimeType: string },
): Promise<{ url: string }> {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    form.append(key, value);
  }
  form.append("file", {
    uri: file.uri,
    name: file.fileName,
    type: file.mimeType || "image/jpeg",
  } as unknown as Blob);
  return postMultipart(path, form);
}

export async function apiUploadPropertyImage(input: {
  uri: string;
  fileName: string;
  mimeType: string;
}): Promise<{ url: string }> {
  return uploadMultipart("/api/uploads/property-image", {}, input);
}

export async function apiUploadAvatar(input: {
  uri: string;
  fileName: string;
  mimeType: string;
}): Promise<{ url: string }> {
  return uploadMultipart("/api/uploads/avatar", {}, input);
}
