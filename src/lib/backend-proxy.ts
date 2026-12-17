import { NextRequest, NextResponse } from "next/server";
import { handleSupabaseAuth } from "@/lib/supabase-auth";

const MAX_REQUEST_BYTES = 64 * 1024;
const ALLOWED_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);
const FORWARDED_REQUEST_HEADERS = ["accept", "accept-language", "content-type", "cookie", "origin"] as const;
const FORWARDED_RESPONSE_HEADERS = ["cache-control", "content-type", "location", "retry-after", "www-authenticate", "x-request-id"] as const;

export function resolveBackendTarget(baseUrl: string, path: string[], search = ""): URL {
  if (!Array.isArray(path) || path.length === 0 || path.length > 12) {
    throw new Error("Invalid API path.");
  }
  if (!path.every((part) => typeof part === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(part) && part !== "." && part !== "..")) {
    throw new Error("Invalid API path.");
  }
  if (search && (!search.startsWith("?") || search.length > 4096 || /[\\r\\n]/.test(search))) {
    throw new Error("Invalid query string.");
  }

  const base = new URL(baseUrl);
  const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
  if (!["https:", "http:"].includes(base.protocol) || base.username || base.password || base.search || base.hash || base.pathname !== "/") {
    throw new Error("MISSION_SKY_API_URL must be a clean API origin.");
  }
  if (base.protocol !== "https:" && !localHosts.has(base.hostname)) {
    throw new Error("The Mission Sky API must use HTTPS outside localhost.");
  }

  return new URL(`/v1/${path.map(encodeURIComponent).join("/")}${search}`, base.origin);
}

export async function proxyMissionSkyApi(request: NextRequest, path: string[]): Promise<NextResponse> {
  if (!ALLOWED_METHODS.has(request.method)) {
    return NextResponse.json({ error: "METHOD_NOT_ALLOWED", message: "This API method is not supported." }, { status: 405 });
  }

  // Supabase Auth owns email/password identity and cookie sessions. Do not send these
  // endpoints to the legacy Mission Sky API, which uses a separate session format.
  const authResponse = await handleSupabaseAuth(request, path);
  if (authResponse) return authResponse;

  const configuredOrigin = process.env.MISSION_SKY_API_URL;
  if (!configuredOrigin) {
    return NextResponse.json({ error: "API_NOT_CONFIGURED", message: "Mission Agni services are temporarily unavailable. Please try again later." }, { status: 503 });
  }

  let target: URL;
  try {
    target = resolveBackendTarget(configuredOrigin, path, request.nextUrl.search);
  } catch {
    return NextResponse.json({ error: "INVALID_API_TARGET", message: "The requested API path is invalid." }, { status: 400 });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "REQUEST_TOO_LARGE", message: "The request is too large." }, { status: 413 });
  }

  let body: ArrayBuffer | undefined;
  if (request.method !== "GET") {
    body = await request.arrayBuffer();
    if (body.byteLength > MAX_REQUEST_BYTES) {
      return NextResponse.json({ error: "REQUEST_TOO_LARGE", message: "The request is too large." }, { status: 413 });
    }
  }

  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
      signal: request.signal,
    });

    const responseHeaders = new Headers();
    for (const name of FORWARDED_RESPONSE_HEADERS) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    const cookies = upstream.headers.getSetCookie?.() ?? [];
    for (const cookie of cookies) responseHeaders.append("set-cookie", cookie);

    return new NextResponse(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return NextResponse.json({ error: "API_UNAVAILABLE", message: "Mission Agni services are temporarily unavailable." }, { status: 502 });
  }
}
