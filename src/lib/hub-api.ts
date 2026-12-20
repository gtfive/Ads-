import { hasPlatformRole } from "@/lib/platform-permissions";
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
  if (path[0] !== "hub" || !["services", "workspaces", "catalogue", "media", "releases", "audit", "notifications", "integrations", "website-settings"].includes(path[1] || "") || path.length > 3) return null;
  const action = path[1];
  const allowed = action === "services" || action === "integrations" ? ["GET"] : action === "notifications" ? ["GET", "PATCH"] : action === "website-settings" ? ["GET", "PATCH", "POST"] : action === "catalogue" || action === "media" || action === "releases" ? ["GET", "POST", "PATCH", "DELETE"] : action === "audit" ? ["GET"] : ["GET", "POST"];
  if (!allowed.includes(request.method)) {
    return NextResponse.json({ error: "METHOD_NOT_ALLOWED", message: "This Hub API method is not supported." }, { status: 405 });
  }
  const config = settings();
  if (!config) return NextResponse.json({ error: "HUB_NOT_CONFIGURED", message: "Mission Agni Hub services are not configured." }, { status: 503 });


  if (action === "website-settings") {
    const token = request.cookies.get(ACCESS_COOKIE)?.value;
    const user = token ? await currentUser(config.url, config.key, token) : null;
    const isOwner = typeof user?.id === "string" && hasPlatformRole(user, ["owner"]);
    const publicHeaders = { apikey: config.key, Authorization: "Bearer " + config.key };
    if (request.method === "GET") {
      const headers = isOwner ? { apikey: config.key, Authorization: "Bearer " + token } : publicHeaders;
      const endpoint = isOwner ? config.url + "/rest/v1/hub_website_drafts?select=id,config,updated_at&id=eq.true" : config.url + "/rest/v1/hub_website_published?select=config,published_at&id=eq.true";
      const upstream = await fetch(endpoint, { cache: "no-store", headers });
      const payload = await json(upstream);
      if (!upstream.ok) return NextResponse.json({ error: "WEBSITE_SETTINGS_LOAD_FAILED", message: "Website settings could not be loaded from the database." }, { status: 502 });
      if (!isOwner) return NextResponse.json({ published: Array.isArray(payload) ? payload[0]?.config ?? null : null });
      const publishedResponse = await fetch(config.url + "/rest/v1/hub_website_published?select=config,published_at&id=eq.true", { cache: "no-store", headers: publicHeaders });
      const publishedPayload = await json(publishedResponse);
      if (!publishedResponse.ok) return NextResponse.json({ error: "WEBSITE_PUBLISHED_LOAD_FAILED", message: "Published website settings could not be loaded." }, { status: 502 });
      return NextResponse.json({ draft: Array.isArray(payload) ? payload[0]?.config ?? null : null, published: Array.isArray(publishedPayload) ? publishedPayload[0]?.config ?? null : null });
    }
    if (!isOwner) return NextResponse.json({ error: "OWNER_REQUIRED", message: "Only the verified platform Owner can change website settings." }, { status: token ? 403 : 401 });
    const headers = { apikey: config.key, Authorization: "Bearer " + token, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=representation" };
    if (request.method === "PATCH") {
      let input: Record<string, unknown>;
      try { input = await request.json(); } catch { return NextResponse.json({ error: "INVALID_WEBSITE_SETTINGS", message: "Website settings are invalid." }, { status: 400 }); }
      const value = input.config && typeof input.config === "object" && !Array.isArray(input.config) ? input.config as Record<string, unknown> : null;
      const str = (key: string, max: number) => typeof value?.[key] === "string" && String(value[key]).trim().length > 0 && String(value[key]).length <= max;
      const links = value?.publicLinks;
      const sections = value?.publicSections;
      const validLinks = Array.isArray(links) && links.length <= 40 && links.every((item) => item && typeof item === "object" && typeof item.id === "string" && /^[a-z0-9-]{1,60}$/.test(item.id) && typeof item.label === "string" && item.label.trim().length > 0 && item.label.length <= 80 && typeof item.href === "string" && item.href.startsWith("/") && !item.href.startsWith("//") && item.href.length <= 240 && typeof item.visible === "boolean");
      const validSections = Array.isArray(sections) && sections.length <= 40 && sections.every((item) => item && typeof item === "object" && typeof item.id === "string" && /^[a-z0-9-]{1,60}$/.test(item.id) && typeof item.name === "string" && item.name.trim().length > 0 && item.name.length <= 120 && typeof item.description === "string" && item.description.length <= 500 && typeof item.visible === "boolean");
      if (!value || !str("siteTitle", 120) || !str("logoText", 5) || !str("siteDescription", 1000) || !str("banner", 180) || !str("ctaText", 80) || !validLinks || !validSections) return NextResponse.json({ error: "INVALID_WEBSITE_SETTINGS", message: "Check the website text, menu links and section visibility before saving." }, { status: 400 });
      const upstream = await fetch(config.url + "/rest/v1/hub_website_drafts?on_conflict=id", { method: "POST", cache: "no-store", headers, body: JSON.stringify({ id: true, config: value, updated_by: user.id, updated_at: new Date().toISOString() }) });
      const payload = await json(upstream);
      if (!upstream.ok) return NextResponse.json({ error: "WEBSITE_DRAFT_SAVE_FAILED", message: "The draft could not be saved. Check Owner permissions and database policies." }, { status: upstream.status === 403 ? 403 : 502 });
      return NextResponse.json({ success: true, draft: Array.isArray(payload) ? payload[0]?.config ?? value : value });
    }
    const draftResponse = await fetch(config.url + "/rest/v1/hub_website_drafts?select=config&id=eq.true", { cache: "no-store", headers: { apikey: config.key, Authorization: "Bearer " + token } });
    const draftPayload = await json(draftResponse);
    const draft = Array.isArray(draftPayload) ? draftPayload[0]?.config : null;
    if (!draftResponse.ok || !draft) return NextResponse.json({ error: "WEBSITE_DRAFT_MISSING", message: "Save a website draft before publishing it." }, { status: 409 });
    const publishedResponse = await fetch(config.url + "/rest/v1/hub_website_published?on_conflict=id", { method: "POST", cache: "no-store", headers, body: JSON.stringify({ id: true, config: draft, published_by: user.id, published_at: new Date().toISOString() }) });
    if (!publishedResponse.ok) return NextResponse.json({ error: "WEBSITE_PUBLISH_FAILED", message: "The website draft was saved, but publishing failed." }, { status: 502 });
    return NextResponse.json({ success: true, published: draft });
  }

  if (action === "notifications" || action === "integrations") {
    const token = request.cookies.get(ACCESS_COOKIE)?.value;
    if (!token) return NextResponse.json({ error: "AUTH_REQUIRED", message: "Sign in to view platform notifications and integrations." }, { status: 401 });
    const user = await currentUser(config.url, config.key, token);
    if (typeof user?.id !== "string") return NextResponse.json({ error: "AUTH_REQUIRED", message: "Your session has expired. Please sign in again." }, { status: 401 });
    const headers = { apikey: config.key, Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

    if (action === "integrations") {
      if (!hasPlatformRole(user, ["owner", "manager"])) return NextResponse.json({ error: "FORBIDDEN", message: "A platform Owner or Manager role is required." }, { status: 403 });
      const upstream = await fetch(`${config.url}/rest/v1/hub_platform_integrations?select=id,provider_key,provider_name,category,status,capabilities,public_config,last_checked_at,last_error_safe,updated_at&order=category.asc,provider_name.asc`, { cache: "no-store", headers });
      const payload = await json(upstream);
      if (!upstream.ok) return NextResponse.json({ error: "INTEGRATIONS_LOAD_FAILED", message: "Integration registry could not be loaded." }, { status: 502 });
      return NextResponse.json({ integrations: Array.isArray(payload) ? payload : [] });
    }

    if (request.method === "GET") {
      const url = new URL(request.url);
      const limit = Math.min(100, Math.max(1, Number.parseInt(url.searchParams.get("limit") || "30", 10) || 30));
      const query = new URLSearchParams({
        select: "id,event_type,title,message,severity,action_url,read_at,created_at",
        recipient_user_id: `eq.${user.id}`,
        order: "created_at.desc",
        limit: String(limit),
      });
      const [feed, unread] = await Promise.all([
        fetch(`${config.url}/rest/v1/hub_user_notifications?${query.toString()}`, { cache: "no-store", headers }),
        fetch(`${config.url}/rest/v1/hub_user_notifications?select=id&recipient_user_id=eq.${user.id}&read_at=is.null&limit=0`, { cache: "no-store", headers: { ...headers, Prefer: "count=exact" } }),
      ]);
      const payload = await json(feed);
      if (!feed.ok || !unread.ok) return NextResponse.json({ error: "NOTIFICATIONS_LOAD_FAILED", message: "Your notification inbox could not be loaded." }, { status: 502 });
      const range = unread.headers.get("content-range");
      const unreadCount = range && range.includes("/") ? Number(range.split("/")[1]) || 0 : 0;
      return NextResponse.json({ notifications: Array.isArray(payload) ? payload : [], unreadCount });
    }

    let input: Record<string, unknown>;
    try { input = await request.json(); } catch { return NextResponse.json({ error: "INVALID_REQUEST", message: "Choose a notification to mark as read." }, { status: 400 }); }
    const markAll = input.action === "mark_all_read";
    const id = typeof input.id === "string" ? input.id : "";
    if (!markAll && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
      return NextResponse.json({ error: "INVALID_NOTIFICATION_ID", message: "The notification identifier is invalid." }, { status: 400 });
    }
    const filter = markAll ? "read_at=is.null" : `id=eq.${id}&read_at=is.null`;
    const upstream = await fetch(`${config.url}/rest/v1/hub_user_notifications?recipient_user_id=eq.${user.id}&${filter}`, {
      method: "PATCH", cache: "no-store",
      headers: { ...headers, Prefer: "return=representation" },
      body: JSON.stringify({ read_at: new Date().toISOString() }),
    });
    const payload = await json(upstream);
    if (!upstream.ok) return NextResponse.json({ error: "NOTIFICATION_UPDATE_FAILED", message: "The notification could not be updated." }, { status: 502 });
    return NextResponse.json({ updated: Array.isArray(payload) ? payload.length : 0 });
  }

  if (action === "services") {
    const upstream = await fetch(
      `${config.url}/rest/v1/hub_services?select=service_key,title,description,category,route,status,requires_auth,sort_order&is_listed=eq.true&order=sort_order.asc`,
      { cache: "no-store", headers: { apikey: config.key, Authorization: `Bearer ${config.key}` } },
    );
    const payload = await json(upstream);
    if (!upstream.ok) return NextResponse.json({ error: "HUB_CATALOG_UNAVAILABLE", message: "The service directory is temporarily unavailable." }, { status: 502 });
    return NextResponse.json({ services: payload });
  }


  if (action === "audit") {
    const token = request.cookies.get(ACCESS_COOKIE)?.value;
    if (!token) return NextResponse.json({ error: "AUTH_REQUIRED", message: "Sign in to view the audit trail." }, { status: 401 });
    const user = await currentUser(config.url, config.key, token);
    if (typeof user?.id !== "string") return NextResponse.json({ error: "AUTH_REQUIRED", message: "Your session has expired." }, { status: 401 });
    if (!hasPlatformRole(user, ["owner", "manager"])) return NextResponse.json({ error: "FORBIDDEN", message: "A platform Owner or Manager role is required." }, { status: 403 });
    const url = new URL(request.url);
    const limit = Math.min(100, Math.max(1, Number.parseInt(url.searchParams.get("limit") || "50", 10) || 50));
    const offset = Math.max(0, Number.parseInt(url.searchParams.get("offset") || "0", 10) || 0);
    const category = url.searchParams.get("category");
    const search = (url.searchParams.get("search")?.trim().replace(/[^a-zA-Z0-9 _-]/g, "").slice(0, 100) || "");
    const query = new URLSearchParams({
      select: "id,event_type,event_category,target_table,target_id,action,actor_id,actor_role,changed_fields,before_data,after_data,outcome,created_at",
      order: "created_at.desc",
      limit: String(limit),
      offset: String(offset),
    });
    if (category && ["Content", "Media", "Publishing", "System"].includes(category)) query.set("event_category", `eq.${category}`);
    if (search) query.set("or", `(event_type.ilike.*${search}*,target_table.ilike.*${search}*,target_id.ilike.*${search}*,actor_role.ilike.*${search}*)`);
    const upstream = await fetch(`${config.url}/rest/v1/hub_admin_audit_logs?${query.toString()}`, {
      cache: "no-store",
      headers: { apikey: config.key, Authorization: `Bearer ${token}`, Prefer: "count=exact" },
    });
    const payload = await json(upstream);
    if (!upstream.ok) return NextResponse.json({ error: "AUDIT_LOAD_FAILED", message: "The database audit trail could not be loaded." }, { status: 502 });
    const range = upstream.headers.get("content-range");
    const total = range && range.includes("/") ? Number(range.split("/")[1]) || 0 : null;
    return NextResponse.json({ events: Array.isArray(payload) ? payload : [], total, limit, offset });
  }

  if (action === "releases") {
    const token = request.cookies.get(ACCESS_COOKIE)?.value;
    if (!token) return NextResponse.json({ error: "AUTH_REQUIRED", message: "Sign in to manage content releases." }, { status: 401 });
    const user = await currentUser(config.url, config.key, token);
    if (typeof user?.id !== "string") return NextResponse.json({ error: "AUTH_REQUIRED", message: "Your session has expired. Please sign in again." }, { status: 401 });
    if (!hasPlatformRole(user, ["owner", "manager"])) return NextResponse.json({ error: "FORBIDDEN", message: "A platform Owner or Manager role is required." }, { status: 403 });
    const releaseId = path[2];
    if (releaseId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(releaseId)) return NextResponse.json({ error: "INVALID_RELEASE_ID", message: "The release identifier is invalid." }, { status: 400 });
    const headers = { apikey: config.key, Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
    if (request.method === "GET") {
      const includeSnapshot = new URL(request.url).searchParams.get("includeSnapshot") === "1";
      const listFields = "id,content_type,content_id,version_number,status," + (includeSnapshot ? "snapshot," : "") + "change_summary,created_by,reviewed_by,published_by,created_at,updated_at,reviewed_at,published_at,hub_content_release_events(id,action,from_status,to_status,actor_id,comment,created_at)";
      const query = releaseId
        ? `id=eq.${releaseId}&select=id,content_type,content_id,version_number,status,snapshot,change_summary,created_by,reviewed_by,published_by,created_at,updated_at,reviewed_at,published_at,hub_content_release_events(id,action,from_status,to_status,actor_id,comment,created_at)&limit=1`
        : `select=${listFields}&order=updated_at.desc&limit=100`;
      const upstream = await fetch(`${config.url}/rest/v1/hub_content_releases?${query}`, { cache: "no-store", headers });
      const payload = await json(upstream);
      if (!upstream.ok) return NextResponse.json({ error: "RELEASES_LOAD_FAILED", message: "Content release history could not be loaded." }, { status: 502 });
      return NextResponse.json(releaseId ? { release: Array.isArray(payload) ? payload[0] ?? null : null } : { releases: payload });
    }
    let input: Record<string, unknown>;
    try { input = await request.json(); } catch { return NextResponse.json({ error: "INVALID_REQUEST", message: "Check the release request details." }, { status: 400 }); }
    let rpc: string;
    let body: Record<string, unknown>;
    if (request.method === "POST") {
      if (input.action === "create" && ["catalogue", "media"].includes(String(input.contentType)) && typeof input.contentId === "string") {
        rpc = "hub_create_content_release";
        body = { p_content_type: input.contentType, p_content_id: input.contentId, p_change_summary: typeof input.changeSummary === "string" ? input.changeSummary : "" };
      } else if (input.action === "rollback_draft" && typeof input.sourceReleaseId === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.sourceReleaseId)) {
        rpc = "hub_clone_content_release";
        body = { p_source_release_id: input.sourceReleaseId, p_change_summary: typeof input.changeSummary === "string" ? input.changeSummary : "Rollback candidate" };
      } else {
        return NextResponse.json({ error: "INVALID_RELEASE_REQUEST", message: "Choose a real content item or a saved version to create a release draft." }, { status: 400 });
      }
    } else if (request.method === "PATCH" && releaseId) {
      if (["approve", "reject", "publish", "archive"].includes(String(input.action)) && !hasPlatformRole(user, ["owner"])) {
        return NextResponse.json({ error: "OWNER_REQUIRED", message: "Only the platform Owner can approve, reject, publish or archive content." }, { status: 403 });
      }
      if (input.action === "update") {
        if (!input.snapshot || typeof input.snapshot !== "object" || Array.isArray(input.snapshot)) return NextResponse.json({ error: "INVALID_SNAPSHOT", message: "A valid content snapshot is required." }, { status: 400 });
        rpc = "hub_update_content_release";
        body = { p_release_id: releaseId, p_snapshot: input.snapshot, p_change_summary: typeof input.changeSummary === "string" ? input.changeSummary : "" };
      } else if (["submit_for_review", "approve", "reject", "publish", "archive"].includes(String(input.action))) {
        rpc = "hub_transition_content_release";
        body = { p_release_id: releaseId, p_action: input.action, p_comment: typeof input.comment === "string" ? input.comment : "" };
      } else return NextResponse.json({ error: "INVALID_RELEASE_ACTION", message: "This release action is not supported." }, { status: 400 });
    } else return NextResponse.json({ error: "RELEASE_ID_REQUIRED", message: "Choose a release before changing its state." }, { status: 400 });
    const upstream = await fetch(`${config.url}/rest/v1/rpc/${rpc}`, { method: "POST", cache: "no-store", headers, body: JSON.stringify(body) });
    const payload = await json(upstream);
    if (!upstream.ok) return NextResponse.json({ error: "RELEASE_ACTION_FAILED", message: typeof payload.message === "string" ? payload.message.slice(0, 220) : "The release action was rejected by server-side workflow rules." }, { status: upstream.status === 401 || upstream.status === 403 ? upstream.status : upstream.status === 404 ? 404 : 409 });
    return NextResponse.json({ release: payload });
  }

  if (action === "media") {
    const supabaseUrl = config.url;
    const supabaseKey = config.key;
    const token = request.cookies.get(ACCESS_COOKIE)?.value;
    if (!token) return NextResponse.json({ error: "AUTH_REQUIRED", message: "Sign in to manage media assets." }, { status: 401 });
    const user = await currentUser(supabaseUrl, supabaseKey, token);
    if (typeof user?.id !== "string") return NextResponse.json({ error: "AUTH_REQUIRED", message: "Your session has expired. Please sign in again." }, { status: 401 });
    if (!hasPlatformRole(user, ["owner", "manager"])) {
      return NextResponse.json({ error: "FORBIDDEN", message: "A platform Owner or Manager role is required." }, { status: 403 });
    }
    const bucket = "MISSION AGNI";
    const columns = "id,storage_path,original_name,mime_type,size_bytes,category,alt_text,caption,status,uploaded_by,created_at,updated_at";
    const assetId = path[2];
    if (assetId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(assetId)) {
      return NextResponse.json({ error: "INVALID_ASSET_ID", message: "The media asset identifier is invalid." }, { status: 400 });
    }

    async function signedUrl(storagePath: string) {
      const encodedPath = storagePath.split("/").map(encodeURIComponent).join("/");
      const response = await fetch(`${supabaseUrl}/storage/v1/object/sign/${bucket}/${encodedPath}`, {
        method: "POST", cache: "no-store",
        headers: { apikey: supabaseKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ expiresIn: 3600 }),
      });
      const payload = await json(response);
      const value = payload.signedURL || payload.signedUrl;
      if (!response.ok || typeof value !== "string") return null;
      return value.startsWith("/") ? `${supabaseUrl}/storage/v1${value}` : value;
    }

    if (request.method === "GET") {
      const upstream = await fetch(`${supabaseUrl}/rest/v1/hub_media_assets?select=${columns}&order=created_at.desc&limit=100`, {
        cache: "no-store", headers: { apikey: supabaseKey, Authorization: `Bearer ${token}` },
      });
      const payload = await json(upstream);
      if (!upstream.ok) return NextResponse.json({ error: "MEDIA_LOAD_FAILED", message: "Media records could not be loaded." }, { status: 502 });
      const assets = Array.isArray(payload) ? await Promise.all(payload.map(async (item) => ({
        ...item,
        preview_url: await signedUrl(String((item as Record<string, unknown>).storage_path || "")),
      }))) : [];
      return NextResponse.json({ assets });
    }

    if (request.method === "POST") {
      const length = Number(request.headers.get("content-length") || 0);
      if (length > 6 * 1024 * 1024) return NextResponse.json({ error: "FILE_TOO_LARGE", message: "Maximum upload size is 5 MB." }, { status: 413 });
      let form: FormData;
      try { form = await request.formData(); }
      catch { return NextResponse.json({ error: "INVALID_UPLOAD", message: "Choose a valid image file." }, { status: 400 }); }
      const file = form.get("file");
      if (!(file instanceof File) || file.size < 1 || file.size > 5 * 1024 * 1024) {
        return NextResponse.json({ error: "INVALID_FILE_SIZE", message: "Choose an image up to 5 MB." }, { status: 400 });
      }
      const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/gif": "gif" };
      const extension = extensions[file.type];
      if (!extension) return NextResponse.json({ error: "UNSUPPORTED_FILE_TYPE", message: "Only JPEG, PNG, WebP, AVIF and GIF images are allowed." }, { status: 415 });
      const altText = String(form.get("altText") || "").trim();
      const caption = String(form.get("caption") || "").trim();
      const category = String(form.get("category") || "General");
      const categories = ["General", "Website logo", "Homepage banner", "Product thumbnail", "Service illustration", "Festival campaign", "Social media"];
      if (!categories.includes(category) || altText.length > 250 || caption.length > 500) return NextResponse.json({ error: "INVALID_METADATA", message: "Choose a valid category and keep alt text/caption within the limits." }, { status: 400 });
      const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
      const starts = (...bytes: number[]) => bytes.every((byte, index) => header[index] === byte);
      const validSignature =
        (file.type === "image/jpeg" && starts(0xff, 0xd8, 0xff)) ||
        (file.type === "image/png" && starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) ||
        (file.type === "image/webp" && starts(0x52, 0x49, 0x46, 0x46) && header[8] === 0x57 && header[9] === 0x45 && header[10] === 0x42 && header[11] === 0x50) ||
        (file.type === "image/gif" && ((starts(0x47, 0x49, 0x46, 0x38, 0x37, 0x61)) || starts(0x47, 0x49, 0x46, 0x38, 0x39, 0x61))) ||
        (file.type === "image/avif" && header[4] === 0x66 && header[5] === 0x74 && header[6] === 0x79 && header[7] === 0x70 && header[8] === 0x61 && header[9] === 0x76 && header[10] === 0x69 && header[11] === 0x66);
      if (!validSignature) return NextResponse.json({ error: "INVALID_IMAGE_CONTENT", message: "The file content does not match its image format." }, { status: 415 });
      const originalName = file.name.replace(/[\\\\/]/g, "_").replace(/[\\u0000-\\u001f]/g, "").slice(0, 255) || `upload.${extension}`;
      const storagePath = `owner/${user.id}/${crypto.randomUUID()}.${extension}`;
      const upload = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${storagePath.split("/").map(encodeURIComponent).join("/")}`, {
        method: "POST", cache: "no-store",
        headers: { apikey: supabaseKey, Authorization: `Bearer ${token}`, "Content-Type": file.type, "x-upsert": "false" },
        body: await file.arrayBuffer(),
      });
      if (!upload.ok) {
        const failure = await json(upload);
        return NextResponse.json({ error: "STORAGE_UPLOAD_FAILED", message: typeof failure.message === "string" ? failure.message.slice(0, 180) : "Supabase Storage rejected the upload. Check the media bucket setup." }, { status: upload.status === 413 ? 413 : 502 });
      }
      const insert = await fetch(`${supabaseUrl}/rest/v1/hub_media_assets?select=${columns}`, {
        method: "POST", cache: "no-store",
        headers: { apikey: supabaseKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify({ storage_path: storagePath, original_name: originalName, mime_type: file.type, size_bytes: file.size, category, alt_text: altText, caption, uploaded_by: user.id, updated_by: user.id }),
      });
      const savedPayload = await json(insert);
      if (!insert.ok || !Array.isArray(savedPayload) || !savedPayload[0]) {
        await fetch(`${supabaseUrl}/storage/v1/object/${bucket}`, {
          method: "DELETE", cache: "no-store",
          headers: { apikey: supabaseKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ prefixes: [storagePath] }),
        }).catch(() => null);
        return NextResponse.json({ error: "MEDIA_METADATA_SAVE_FAILED", message: "The uploaded image could not be registered. The temporary upload was rolled back." }, { status: 502 });
      }
      const saved = savedPayload[0] as Record<string, unknown>;
      return NextResponse.json({ asset: { ...saved, preview_url: await signedUrl(storagePath) } }, { status: 201 });
    }

    if (request.method === "PATCH") {
      if (!assetId) return NextResponse.json({ error: "ASSET_ID_REQUIRED", message: "Choose an asset to update." }, { status: 400 });
      let input: Record<string, unknown>;
      try { input = await request.json(); }
      catch { return NextResponse.json({ error: "INVALID_REQUEST", message: "Check the media details." }, { status: 400 }); }
      const record: Record<string, unknown> = { updated_by: user.id };
      if (input.altText !== undefined) {
        if (typeof input.altText !== "string" || input.altText.length > 250) return NextResponse.json({ error: "INVALID_ALT_TEXT", message: "Alt text must be 250 characters or fewer." }, { status: 400 });
        record.alt_text = input.altText.trim();
      }
      if (input.caption !== undefined) {
        if (typeof input.caption !== "string" || input.caption.length > 500) return NextResponse.json({ error: "INVALID_CAPTION", message: "Caption must be 500 characters or fewer." }, { status: 400 });
        record.caption = input.caption.trim();
      }
      if (input.category !== undefined) {
        const categories = ["General", "Website logo", "Homepage banner", "Product thumbnail", "Service illustration", "Festival campaign", "Social media"];
        if (typeof input.category !== "string" || !categories.includes(input.category)) return NextResponse.json({ error: "INVALID_CATEGORY", message: "Choose a valid media category." }, { status: 400 });
        record.category = input.category;
      }
      if (input.status !== undefined) return NextResponse.json({ error: "RELEASE_WORKFLOW_REQUIRED", message: "Content status can only change through the approved release workflow." }, { status: 409 });
      const upstream = await fetch(`${supabaseUrl}/rest/v1/hub_media_assets?id=eq.${assetId}&select=${columns}`, {
        method: "PATCH", cache: "no-store",
        headers: { apikey: supabaseKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify(record),
      });
      const payload = await json(upstream);
      if (!upstream.ok) return NextResponse.json({ error: "MEDIA_UPDATE_FAILED", message: "Media metadata could not be updated." }, { status: 502 });
      if (!Array.isArray(payload) || !payload[0]) return NextResponse.json({ error: "ASSET_NOT_FOUND", message: "The media asset was not found." }, { status: 404 });
      const saved = payload[0] as Record<string, unknown>;
      return NextResponse.json({ asset: { ...saved, preview_url: await signedUrl(String(saved.storage_path || "")) } });
    }

    return NextResponse.json({ error: "RELEASE_WORKFLOW_REQUIRED", message: "Permanent media deletion is disabled to preserve audit and version history. Use the approved release workflow to archive this asset." }, { status: 409 });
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
    if (!hasPlatformRole(user, ["owner", "manager"])) {
      return NextResponse.json({ error: "FORBIDDEN", message: "A platform Owner or Manager role is required." }, { status: 403 });
    }

    if (request.method === "DELETE") {
      return NextResponse.json({ error: "RELEASE_WORKFLOW_REQUIRED", message: "Permanent deletion is disabled to preserve version history. Use the approved release workflow to archive content." }, { status: 409 });
    }

    let input: Record<string, unknown>;
    try { input = await request.json(); }
    catch { return NextResponse.json({ error: "INVALID_REQUEST", message: "Check the catalogue item details." }, { status: 400 }); }

    const allowedTypes = ["product", "service", "course", "tool"];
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
        status !== undefined ||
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
    if (!itemId) {
      record.status = "draft";
      record.is_listed = false;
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