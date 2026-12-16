import { NextRequest } from "next/server";
import { proxyMissionSkyApi } from "@/lib/backend-proxy";


type RouteContext = { params: Promise<{ path: string[] }> };

async function forward(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxyMissionSkyApi(request, path);
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
