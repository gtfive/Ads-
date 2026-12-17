import { NextRequest, NextResponse } from "next/server";
import { verifyRequestSession } from "@/lib/auth/supabase";

const PRIVATE_PAGE_PATHS = [
  "/learning/my-learning",
  "/profile",
  "/settings",
  "/notifications",
  "/organization",
  "/accounts",
  "/admin",
];

const PUBLIC_CATALOGUE_READS = [
  "/api/v1/learning/tracks",
  "/api/v1/learning/resources",
  "/api/v1/products",
];

function isPublicCatalogueRead(pathname: string, method: string) {
  if (method !== "GET" && method !== "HEAD") return false;
  return PUBLIC_CATALOGUE_READS.some((path) => pathname === path || pathname.startsWith(path + "/"));
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAuthApi = pathname.startsWith("/api/v1/auth/");
  const isApiRequest = pathname.startsWith("/api/");
  const isProtectedApi = isApiRequest && !isAuthApi && !isPublicCatalogueRead(pathname, request.method);
  const isPrivatePage = PRIVATE_PAGE_PATHS.some((path) => pathname === path || pathname.startsWith(path + "/"));

  if (!isProtectedApi && !isPrivatePage) return NextResponse.next();

  const response = NextResponse.next();
  const user = await verifyRequestSession(request, response);
  if (user) return response;

  const referer = request.headers.get("referer");
  let returnTo = "/";
  if (referer) {
    try {
      const ref = new URL(referer);
      if (ref.origin === request.nextUrl.origin) returnTo = ref.pathname + ref.search;
    } catch {
      returnTo = "/";
    }
  }

  if (isProtectedApi) {
    const denied = NextResponse.json({
      code: "AUTH_REQUIRED",
      message: "Create a free account or sign in to use this service.",
      loginUrl: "/sign-in?next=" + encodeURIComponent(returnTo),
    }, { status: 401, headers: response.headers });
    response.cookies.getAll().forEach((cookie) => denied.cookies.set(cookie));
    return denied;
  }

  const loginUrl = new URL("/sign-in", request.url);
  loginUrl.searchParams.set("next", pathname + request.nextUrl.search);
  response.cookies.getAll().forEach((cookie) => {
    loginUrl.searchParams.set("session", "refresh");
  });
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/api/:path*", "/learning/my-learning/:path*", "/profile/:path*", "/settings/:path*", "/notifications/:path*", "/organization/:path*", "/accounts/:path*", "/admin/:path*"],
};
