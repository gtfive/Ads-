import { NextRequest, NextResponse } from "next/server";

const ACCESS_COOKIE = "mission_agni_access";

function settings() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    return { url: parsed.origin, key };
  } catch {
    return null;
  }
}

async function json(response: Response): Promise<Record<string, unknown>> {
  return response.json().catch(() => ({})) as Promise<Record<string, unknown>>;
}

function slugify(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

async function currentUser(baseUrl: string, key: string, token: string) {
  const response = await fetch(`${baseUrl}/auth/v1/user`, {
    method: "GET",
    cache: "no-store",
    headers: { apikey: key, Authorization: `Bearer ${token}` },
  });
  if (!response.ok) return null;
  return json(response);
}

export async function handleHubApi(request: NextRequest, path: string[]): Promise<NextResponse | null> {
  if (path[0] !== "hub" || !["services", "workspaces"].includes(path[1] || "")) return null;
  const action = path[1];
  const allowed = action === "services" ? ["GET"] : ["GET", "POST"];
  if (!allowed.includes(request.method)) {
    return NextResponse.json({ error: "METHOD_NOT_ALLOWED", message: "This Hub API method is not supported." }, { status: 405 });
  }
  const config = settings();
  if (!config) return NextResponse.json({ error: "HUB_NOT_CONFIGURED", message: "Mission Agni Hub services are not configured." }, { status: 503 });

  if (action === "services") {
    const upstream = await fetch(
      `${config.url}/rest/v1/hub_services?select=service_key,title,description,category,route,status,requires_auth,sort_order&is_listed=eq.true&order=sort_order.asc`,
      { cache: "no-store", headers: { apikey: config.key, Authorization: `Bearer ${config.key}` } },
    );
    const payload = await json(upstream);
    if (!upstream.ok) return NextResponse.json({ error: "HUB_CATALOG_UNAVAILABLE", message: "The service directory is temporarily unavailable." }, { status: 502 });
    return NextResponse.json({ services: payload });
  }

  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!token) return NextResponse.json({ error: "AUTH_REQUIRED", message: "Sign in to access your workspace." }, { status: 401 });
  const user = await currentUser(config.url, config.key, token);
  if (typeof user?.id !== "string") return NextResponse.json({ error: "AUTH_REQUIRED", message: "Your session has expired. Please sign in again." }, { status: 401 });

  if (request.method === "GET") {
    const upstream = await fetch(
      `${config.url}/rest/v1/hub_workspaces?select=id,name,slug,owner_id,created_at&order=created_at.desc`,
      { cache: "no-store", headers: { apikey: config.key, Authorization: `Bearer ${token}` } },
    );
    const payload = await json(upstream);
    if (!upstream.ok) return NextResponse.json({ error: "WORKSPACE_LOAD_FAILED", message: "Your workspaces could not be loaded." }, { status: 502 });
    return NextResponse.json({ workspaces: payload });
  }

  let input: Record<string, unknown>;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_REQUEST", message: "Enter a workspace name." }, { status: 400 });
  }
  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (name.length < 2 || name.length > 100) {
    return NextResponse.json({ error: "INVALID_WORKSPACE_NAME", message: "Workspace name must be between 2 and 100 characters." }, { status: 400 });
  }
  const baseSlug = slugify(name);
  if (baseSlug.length < 2) return NextResponse.json({ error: "INVALID_WORKSPACE_NAME", message: "Choose a workspace name using letters or numbers." }, { status: 400 });
  const slug = `${baseSlug}-${String(user.id).slice(0, 8)}`;
  const upstream = await fetch(`${config.url}/rest/v1/hub_workspaces?select=id,name,slug,owner_id,created_at`, {
    method: "POST",
    cache: "no-store",
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({ name, slug, owner_id: user.id }),
  });
  const payload = await json(upstream);
  if (!upstream.ok) {
    return NextResponse.json({ error: "WORKSPACE_CREATE_FAILED", message: "Workspace could not be created. Please try again." }, { status: upstream.status === 409 ? 409 : 502 });
  }
  return NextResponse.json({ workspace: Array.isArray(payload) ? payload[0] : payload }, { status: 201 });
}
