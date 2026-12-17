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
  if (path[0] !== "hub" || !["services", "workspaces", "catalogue"].includes(path[1] || "") || path.length > 3) return null;
  const action = path[1];
  const allowed = action === "services" ? ["GET"] : action === "catalogue" ? ["GET", "POST", "PATCH", "DELETE"] : ["GET", "POST"];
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

  if (action === "catalogue") {
    const token = request.cookies.get(ACCESS_COOKIE)?.value;
    const columns = "id,item_key,item_type,title,description,category,route,status,is_featured,is_listed,sort_order,created_at,updated_at";
    const itemId = path[2];
    if (itemId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(itemId)) {
      return NextResponse.json({ error: "INVALID_ITEM_ID", message: "The catalogue item identifier is invalid." }, { status: 400 });
    }

    if (request.method === "GET") {
      const user = token ? await currentUser(config.url, config.key, token) : null;
      const authorization = typeof user?.id === "string" ? token! : config.key;
      const upstream = await fetch(`${config.url}/rest/v1/hub_catalogue_items?select=${columns}&order=sort_order.asc,created_at.desc&limit=200`, {
        cache: "no-store", headers: { apikey: config.key, Authorization: `Bearer ${authorization}` },
      });
      const payload = await json(upstream);
      if (!upstream.ok) return NextResponse.json({ error: "CATALOGUE_LOAD_FAILED", message: "Catalogue records could not be loaded." }, { status: 502 });
      return NextResponse.json({ items: payload });
    }

    const user = token ? await currentUser(config.url, config.key, token) : null;
    if (!token || typeof user?.id !== "string") return NextResponse.json({ error: "AUTH_REQUIRED", message: "Sign in with an authorised platform management account." }, { status: 401 });

    if (request.method === "DELETE") {
      if (!itemId) return NextResponse.json({ error: "ITEM_ID_REQUIRED", message: "Choose a catalogue item to archive or delete." }, { status: 400 });
      const upstream = await fetch(`${config.url}/rest/v1/hub_catalogue_items?id=eq.${itemId}`, {
        method: "DELETE", cache: "no-store",
        headers: { apikey: config.key, Authorization: `Bearer ${token}`, Prefer: "return=minimal" },
      });
      if (!upstream.ok) return NextResponse.json({ error: "CATALOGUE_DELETE_FAILED", message: "The item could not be deleted. Check your platform permissions." }, { status: upstream.status === 403 ? 403 : 502 });
      return NextResponse.json({ success: true });
    }

    let input: Record<string, unknown>;
    try { input = await request.json(); }
    catch { return NextResponse.json({ error: "INVALID_REQUEST", message: "Check the catalogue item details." }, { status: 400 }); }

    const allowedTypes = ["product", "service", "course", "tool"];
    const allowedStatuses = ["draft", "published", "archived"];
    const title = typeof input.title === "string" ? input.title.trim() : "";
    const description = typeof input.description === "string" ? input.description.trim() : "";
    const category = typeof input.category === "string" ? input.category.trim() : "";
    const route = typeof input.route === "string" ? input.route.trim() : "";
    const itemType = input.itemType;
    const status = input.status;
    const sortOrder = input.sortOrder === undefined ? 100 : Number(input.sortOrder);
    if ((!itemId && (!allowedTypes.includes(String(itemType)) || title.length < 2 || title.length > 120)) ||
        (itemId && itemType !== undefined && !allowedTypes.includes(String(itemType))) ||
        (title && (title.length < 2 || title.length > 120)) ||
        (description.length > 2000) ||
        (category && (category.length < 2 || category.length > 80)) ||
        (route && (!route.startsWith("/") || route.length > 240 || route.startsWith("//"))) ||
        (status !== undefined && !allowedStatuses.includes(String(status))) ||
        !Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 100000) {
      return NextResponse.json({ error: "INVALID_CATALOGUE_ITEM", message: "Provide a valid type, title, description, category, internal route, status and sort order." }, { status: 400 });
    }
    const slug = slugify(title || "item");
    const categoryValue = category || (typeof itemType === "string" ? itemType[0].toUpperCase() + itemType.slice(1) : "");
    const routeValue = route || (title ? `/${slug}` : "");
    if (!itemId && (categoryValue.length < 2 || categoryValue.length > 80 || !routeValue.startsWith("/") || routeValue.startsWith("//"))) {
      return NextResponse.json({ error: "INVALID_CATALOGUE_ITEM", message: "A valid category and internal route are required." }, { status: 400 });
    }
    const record: Record<string, unknown> = {
      updated_by: user.id,
      ...(itemId ? {} : { item_key: `${slug || "item"}-${crypto.randomUUID().slice(0, 8)}`, created_by: user.id, category: categoryValue, route: routeValue }),
    };
    if (itemType !== undefined) record.item_type = itemType;
    if (title) record.title = title;
    if (input.description !== undefined) record.description = description;
    if (category) record.category = category;
    if (route) record.route = route;
    if (status !== undefined || !itemId) {
      const nextStatus = status ?? "draft";
      record.status = nextStatus;
      record.is_listed = nextStatus === "published";
    }
    if (input.isFeatured !== undefined) record.is_featured = input.isFeatured === true;
    if (input.sortOrder !== undefined || !itemId) record.sort_order = sortOrder;

    const endpoint = itemId
      ? `${config.url}/rest/v1/hub_catalogue_items?id=eq.${itemId}&select=${columns}`
      : `${config.url}/rest/v1/hub_catalogue_items?select=${columns}`;
    const upstream = await fetch(endpoint, {
      method: itemId ? "PATCH" : "POST", cache: "no-store",
      headers: { apikey: config.key, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify(record),
    });
    const payload = await json(upstream);
    if (!upstream.ok) return NextResponse.json({ error: "CATALOGUE_SAVE_FAILED", message: upstream.status === 403 ? "You do not have permission to manage catalogue items." : "The catalogue item could not be saved." }, { status: upstream.status === 403 ? 403 : upstream.status === 409 ? 409 : 502 });
    const saved = Array.isArray(payload) ? payload[0] : payload;
    if (!saved || typeof saved !== "object" || !("id" in saved)) return NextResponse.json({ error: "CATALOGUE_ITEM_NOT_FOUND", message: "The catalogue item was not found or could not be updated." }, { status: 404 });
    return NextResponse.json({ item: saved }, { status: itemId ? 200 : 201 });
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
