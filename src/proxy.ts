import { NextRequest, NextResponse } from "next/server";
import { verifyRequestSession } from "@/lib/auth/supabase";

const PUBLIC_AUTH_API = ["/api/v1/auth/register", "/api/v1/auth/login", "/api/v1/auth/logout", "/api/v1/auth/session", "/api/v1/auth/verify"];
const PRIVATE_PAGE_PATHS = [
  "/learning/my-learning",
  "/profile",
  "/settings",
  "/notifications",
  "/organization",
  "/accounts",
  "/admin",
];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAuthApi = PUBLIC_AUTH_API.includes(pathname) || pathname.startsWith("/api/v1/auth/");
  const isApiWrite = pathname.startsWith("/api/") && !["GET", "HEAD", "OPTIONS"].includes(request.method) && !isAuthApi;
  const isPrivatePage = PRIVATE_PAGE_PATHS.some((path) => pathname === path || pathname.startsWith(path + "/"));

  if (!isApiWrite && !isPrivatePage) return NextResponse.next();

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
  if (isApiWrite) {
    return NextResponse.json({
      code: "AUTH_REQUIRED",
      message: "Create a free account or sign in to use this service.",
      loginUrl: "/sign-in?next=" + encodeURIComponent(returnTo),
    }, { status: 401, headers: response.headers });
  }

  const loginUrl = new URL("/sign-in", request.url);
  loginUrl.searchParams.set("next", pathname + request.nextUrl.search);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/api/:path*", "/learning/my-learning/:path*", "/profile/:path*", "/settings/:path*", "/notifications/:path*", "/organization/:path*", "/accounts/:path*", "/admin/:path*"],
};
