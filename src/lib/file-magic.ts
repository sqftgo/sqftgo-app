/**
 * Verify upload payloads by magic bytes (not client-declared MIME).
 * Defense-in-depth before calling the BFF upload APIs.
 */

import * as FileSystem from "expo-file-system/legacy";

export type AllowedImageMime = "image/jpeg" | "image/png" | "image/webp" | "image/gif";
export type AllowedKycMime = "image/jpeg" | "image/png" | "image/webp" | "application/pdf";

function startsWith(bytes: Uint8Array, sig: number[]): boolean {
  if (bytes.length < sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (bytes[i] !== sig[i]) return false;
  }
  return true;
}

export function detectAllowedImageMime(bytes: Uint8Array): AllowedImageMime | null {
  if (bytes.length < 3) return null;
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (
    startsWith(bytes, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) ||
    startsWith(bytes, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
  ) {
    return "image/gif";
  }
  if (
    bytes.length >= 12 &&
    startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/[^A-Za-z0-9+/]/g, "");
  const len = clean.length;
  const out = new Uint8Array(Math.floor((len * 3) / 4));
  let o = 0;
  for (let i = 0; i < len; i += 4) {
    const a = B64.indexOf(clean[i] ?? "A");
    const b = B64.indexOf(clean[i + 1] ?? "A");
    const c = B64.indexOf(clean[i + 2] ?? "A");
    const d = B64.indexOf(clean[i + 3] ?? "A");
    out[o++] = (a << 2) | (b >> 4);
    if (i + 2 < len && clean[i + 2] !== undefined) out[o++] = ((b & 15) << 4) | (c >> 2);
    if (i + 3 < len && clean[i + 3] !== undefined) out[o++] = ((c & 3) << 6) | d;
  }
  return o === out.length ? out : out.subarray(0, o);
}

export function mimeFromPickerClaim(claimed?: string | null): AllowedImageMime | null {
  const v = claimed?.trim().toLowerCase() ?? "";
  if (v === "image/jpeg" || v === "image/jpg" || v === "image/pjpeg") return "image/jpeg";
  if (v === "image/png") return "image/png";
  if (v === "image/webp") return "image/webp";
  if (v === "image/gif") return "image/gif";
  return null;
}

export function detectAllowedKycMime(bytes: Uint8Array): AllowedKycMime | null {
  const image = detectAllowedImageMime(bytes);
  if (image && image !== "image/gif") return image;
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46])) return "application/pdf";
  return null;
}

/** Decode enough leading base64 from the picker (JPEG export) for magic-byte checks. */
export function magicBytesFromBase64(b64: string, maxBytes = 32): Uint8Array {
  const charsNeeded = Math.ceil(maxBytes / 3) * 4;
  let slice = b64.slice(0, charsNeeded);
  const pad = (4 - (slice.length % 4)) % 4;
  if (pad) slice += "=".repeat(pad);
  return base64ToBytes(slice).slice(0, maxBytes);
}

/** Copy `content://` (etc.) to cache so native read + multipart upload use a real file path. */
export async function materializePickerUri(uri: string, fileName: string): Promise<string> {
  if (uri.startsWith("file://")) return uri;
  const safe = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const dest = `${FileSystem.cacheDirectory}sqft-upload-${Date.now()}-${safe}`;
  await FileSystem.copyAsync({ from: uri, to: dest });
  return dest;
}

export async function writeBase64ToCache(b64: string, fileName: string): Promise<string> {
  const safe = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const dest = `${FileSystem.cacheDirectory}sqft-upload-${Date.now()}-${safe}`;
  await FileSystem.writeAsStringAsync(dest, b64, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return dest;
}

/** Read leading bytes from a picker URI. `fetch(file://)` is unreliable on Android; use native FS read. */
export async function readUriMagicBytes(uri: string, maxBytes = 32): Promise<Uint8Array> {
  const remote = /^https?:\/\//i.test(uri);
  if (!remote) {
    try {
      const readable = uri.startsWith("file://") ? uri : await materializePickerUri(uri, "probe.bin");
      const b64 = await FileSystem.readAsStringAsync(readable, {
        encoding: FileSystem.EncodingType.Base64,
        position: 0,
        length: maxBytes,
      });
      if (b64.length > 0) return base64ToBytes(b64);
    } catch {
      // fall through to fetch (e.g. web blob URLs)
    }
  }

  const res = await fetch(uri);
  if (!res.ok) throw new Error(`Could not read file (${res.status})`);
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf.slice(0, maxBytes));
}

export function extForMime(mime: string): string {
  switch (mime) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    case "application/pdf":
      return "pdf";
    default:
      return "jpg";
  }
}
