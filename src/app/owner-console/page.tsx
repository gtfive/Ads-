"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Section = "overview" | "workflow" | "system" | "dashboards" | "categories" | "notifications" | "orders" | "celebrations" | "website" | "navigation" | "catalogue" | "services" | "team" | "users" | "invitations" | "permissions" | "integrations" | "campaigns" | "activity" | "security" | "history" | "media" | "support";
type Status = "Available" | "In Development" | "In Progress" | "Maintenance" | "Planned" | "Coming Soon" | "Beta" | "Temporarily Unavailable";
type CatalogueItem = { id: string; name: string; type: string; description: string; status: string; archived: boolean; featured: boolean };
type MediaAsset = { id: string; storage_path: string; original_name: string; mime_type: string; size_bytes: number; category: string; alt_text: string; caption: string; status: string; created_at: string; preview_url: string | null };
type ContentRelease = { id: string; content_type: "catalogue" | "media"; content_id: string; version_number: number; status: string; snapshot?: Record<string, unknown>; change_summary: string; created_at: string; updated_at: string; hub_content_release_events?: { id: string; action: string; from_status: string | null; to_status: string; comment: string; created_at: string }[] };
type AuditLogEvent = { id: string; event: string; category: string; actor: string; time: string; outcome: string; action: string; target_table: string; target_id: string; changed_fields: string[]; before_data: Record<string, unknown> | null; after_data: Record<string, unknown> | null };

const navigation: { id: Section; label: string; group: string; icon: string }[] = [
  { id: "overview", label: "Control Center", group: "Workspace", icon: "◫" },
  { id: "support", label: "Help & Feedback", group: "Workspace", icon: "?" },
  { id: "workflow", label: "Publishing Workflow", group: "Manage", icon: "✓" },
  { id: "system", label: "System Health", group: "Workspace", icon: "⌁" },
  { id: "dashboards", label: "Role Dashboards", group: "Workspace", icon: "▥" },
  { id: "website", label: "Website Control", group: "Manage", icon: "▣" },
  { id: "media", label: "Media & Assets", group: "Manage", icon: "▧" },
  { id: "navigation", label: "Navigation & Sections", group: "Manage", icon: "☷" },
  { id: "catalogue", label: "Content Catalogue", group: "Manage", icon: "▤" },
  { id: "categories", label: "Category Management", group: "Manage", icon: "▧" },
  { id: "notifications", label: "Notifications Center", group: "Workspace", icon: "♧" },
  { id: "orders", label: "Orders & Subscriptions", group: "Workspace", icon: "₹" },
  { id: "celebrations", label: "Festivals & Experiences", group: "Workspace", icon: "✦" },
  { id: "services", label: "Service Availability", group: "Manage", icon: "◈" },
  { id: "team", label: "Team & Roles", group: "People", icon: "♙" },
  { id: "users", label: "User Management", group: "People", icon: "◎" },
  { id: "invitations", label: "Invitations & Access", group: "People", icon: "✉" },
  { id: "permissions", label: "Permissions Matrix", group: "People", icon: "▦" },
  { id: "integrations", label: "Private Integrations", group: "Intelligence", icon: "⌘" },
  { id: "campaigns", label: "Campaign Intelligence", group: "Intelligence", icon: "↗" },
  { id: "activity", label: "Activity Log", group: "Security", icon: "≋" },
  { id: "security", label: "Security Center", group: "Security", icon: "⬡" },
  { id: "history", label: "Version History", group: "Security", icon: "↶" },
];

const initialServices: { name: string; category: string; status: Status; note: string; message: string; launchDate: string }[] = [
  { name: "Ads & Campaign Intelligence", category: "Business", status: "Available", note: "Campaign performance workspace", message: "Explore campaign performance insights.", launchDate: "" },
  { name: "AI Studio", category: "Creative AI", status: "In Development", note: "Creative tools and workflows", message: "We are building new creative workflows.", launchDate: "" },
  { name: "Learning Discovery", category: "Learning", status: "Planned", note: "Learning and career discovery", message: "More learning experiences are planned.", launchDate: "" },
  { name: "AI Assistant", category: "AI", status: "Beta", note: "Conversational AI workspace", message: "Try the early assistant experience.", launchDate: "" },
  { name: "API & Integrations", category: "Platform", status: "Coming Soon", note: "Connect external platforms", message: "Platform connections are coming soon.", launchDate: "" },
];

const statusOptions: Status[] = ["Available", "In Development", "In Progress", "Maintenance", "Planned", "Coming Soon", "Beta", "Temporarily Unavailable"];

function Metric({ label, value, hint }: { label: string; value: string; hint: string }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-[11px] font-semibold uppercase tracking-[.12em] text-slate-400">{label}</p><p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{value}</p><p className="mt-1 text-xs text-slate-500">{hint}</p></div>;
}

export default function OwnerConsolePage() {
  const [section, setSection] = useState<Section>("overview");
  const [services, setServices] = useState(initialServices);
  const [siteTitle, setSiteTitle] = useState("Mission Agni");
  const [logoText, setLogoText] = useState("A.");
  const [ctaText, setCtaText] = useState("Explore ecosystem");
  const [siteDescription, setSiteDescription] = useState("A unified AI technology ecosystem for business, learning and intelligent workflows.");
  const [banner, setBanner] = useState("Build smarter. Move forward.");
  const [published, setPublished] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">("desktop");
  const [notice, setNotice] = useState("");
  const [backendStatus, setBackendStatus] = useState<"checking" | "connected" | "unavailable">("checking");
  const [authStatus, setAuthStatus] = useState<"checking" | "signed_in" | "signed_out" | "unavailable">("checking");
  const [backendCheckedAt, setBackendCheckedAt] = useState<string | null>(null);
  const [backendError, setBackendError] = useState("");
  const [websiteSaving, setWebsiteSaving] = useState(false);
  const [websiteLoading, setWebsiteLoading] = useState(false);
  const [websiteError, setWebsiteError] = useState("");
  const [websiteLoaded, setWebsiteLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const [supportSubject, setSupportSubject] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportPriority, setSupportPriority] = useState("Normal");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [catalogue, setCatalogue] = useState<CatalogueItem[]>([]);
  const [catalogueLoading, setCatalogueLoading] = useState(false);
  const [catalogueSaving, setCatalogueSaving] = useState(false);
  const [catalogueError, setCatalogueError] = useState("");
  const [publicLinks, setPublicLinks] = useState([
    { id: "business", label: "Business", href: "/business-solutions", visible: true },
    { id: "campaigns", label: "Ads & Campaigns", href: "/analytics", visible: true },
    { id: "services", label: "All Services", href: "/hub", visible: true },
    { id: "products", label: "Products", href: "/products", visible: true },
    { id: "learning", label: "Learning Discovery", href: "/learning", visible: true },
    { id: "studio", label: "AI Studio", href: "/ai-studio", visible: true },
    { id: "assistant", label: "AI Assistant", href: "/ai-assistant", visible: true },
    { id: "integrations", label: "API & Integrations", href: "/integrations", visible: true },
    { id: "marketplace", label: "Marketplace", href: "/marketplace", visible: true },
    { id: "developers", label: "Developers", href: "/developers", visible: true },
    { id: "pricing", label: "Pricing", href: "/pricing", visible: true },
    { id: "support", label: "Help & Support", href: "/support", visible: true },
  ]);
  const [publicSections, setPublicSections] = useState([
    { id: "hero", name: "Homepage hero banner", description: "Main headline, description and primary call to action", visible: true },
    { id: "featured", name: "Featured products & services", description: "Selected items highlighted on the homepage", visible: true },
    { id: "business", name: "Business solutions", description: "Business-focused product and service introduction", visible: true },
    { id: "learning", name: "Learning discovery", description: "Learning and career discovery entry point", visible: true },
    { id: "tools", name: "AI tools showcase", description: "Public preview of available AI tools", visible: true },
    { id: "trust", name: "Trust & platform information", description: "Security, platform information and trust content", visible: true },
    { id: "footer", name: "Footer navigation", description: "Footer links and contact information", visible: true },
  ]);
  const [users, setUsers] = useState([
    { id: "MA-1001", name: "Aarav Sharma", email: "aarav@example.com", role: "Normal User", status: "Active" },
    { id: "MA-1002", name: "Meera Verma", email: "meera@example.com", role: "Manager", status: "Invited" },
    { id: "MA-1003", name: "Kabir Khan", email: "kabir@example.com", role: "Partner", status: "Active" },
  ]);
  const [invitations, setInvitations] = useState([
    { id: "INV-2401", email: "meera@example.com", role: "Manager", status: "Pending", expires: "In 7 days", sentAt: "Sample invitation" },
    { id: "INV-2402", email: "partner@example.com", role: "Partner", status: "Expired", expires: "Expired", sentAt: "Sample invitation" },
  ]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Employee");
  const [inviteExpiry, setInviteExpiry] = useState("7 days");
  const [inviteFilter, setInviteFilter] = useState("All");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("All roles");
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("Normal User");
  const [showUserForm, setShowUserForm] = useState(false);
  const permissionRoles = ["Manager", "Employee", "Partner", "Normal User"] as const;
  const permissionModules = [
    { id: "website", label: "Website content" },
    { id: "catalogue", label: "Products, services & catalogue" },
    { id: "services", label: "Service availability" },
    { id: "users", label: "User directory" },
    { id: "team", label: "Team & invitations" },
    { id: "campaigns", label: "Campaign intelligence" },
    { id: "integrations", label: "Private integrations" },
    { id: "activity", label: "Activity log" },
    { id: "security", label: "Security center" },
  ];
  const permissionActions = ["View", "Create", "Edit", "Publish", "Manage users"] as const;
  const [permissionRole, setPermissionRole] = useState("Manager");
  const [permissionMatrix, setPermissionMatrix] = useState<Record<string, string[]>>({
    Manager: ["website:View", "catalogue:View", "catalogue:Create", "catalogue:Edit", "services:View", "services:Edit", "users:View", "team:View", "campaigns:View", "activity:View"],
    Employee: ["catalogue:View", "catalogue:Create", "services:View"],
    Partner: ["campaigns:View"],
    "Normal User": ["website:View", "catalogue:View", "services:View"],
  });
  const [rolePermissions, setRolePermissions] = useState({
    Manager: ["website", "catalogue", "services", "activity"],
    Employee: ["catalogue", "services"],
    Partner: ["campaigns"],
  });
  const [categories, setCategories] = useState([
    { id: 1, name: "Business & Growth", type: "Product", description: "Business tools and growth solutions", active: true },
    { id: 2, name: "AI & Automation", type: "Tool", description: "AI-powered tools and automation", active: true },
    { id: 3, name: "Creative Studio", type: "Service", description: "Creative production and workflows", active: true },
    { id: 4, name: "Career & Skills", type: "Course", description: "Career discovery and skill development", active: true },
    { id: 5, name: "Analytics", type: "Product", description: "Insights, measurement and reporting", active: true },
  ]);
  const [notifications, setNotifications] = useState([
    { id: 1, title: "Owner access security setup pending", detail: "Complete server-side owner authentication before enabling access.", category: "Security", priority: "High", time: "Development reminder", read: false },
    { id: 2, title: "Admin console preview updated", detail: "Category Management module is available in the owner console preview.", category: "System", priority: "Normal", time: "Latest milestone", read: false },
    { id: 3, title: "Backend integration is not connected", detail: "Local preview changes are not persisted to the live website.", category: "System", priority: "Normal", time: "Workspace notice", read: true },
  ]);
  const [orders, setOrders] = useState([
    { id: "MA-1048", customer: "Aarav Sharma", email: "aarav@example.com", item: "Growth Analytics Pro", kind: "Product", amount: 2499, payment: "Paid", subscription: "Active", date: "17 Dec 2026", reviewed: false },
    { id: "MA-1047", customer: "Meera Singh", email: "meera@example.com", item: "Career Launch Toolkit", kind: "Course", amount: 999, payment: "Pending", subscription: "—", date: "16 Dec 2026", reviewed: false },
    { id: "MA-1046", customer: "Kabir Verma", email: "kabir@example.com", item: "Campaign Intelligence", kind: "Service", amount: 4999, payment: "Paid", subscription: "Active", date: "15 Dec 2026", reviewed: true },
    { id: "MA-1045", customer: "Isha Gupta", email: "isha@example.com", item: "AI Workspace Starter", kind: "Tool", amount: 499, payment: "Failed", subscription: "—", date: "14 Dec 2026", reviewed: false },
    { id: "MA-1044", customer: "Rohan Das", email: "rohan@example.com", item: "Growth Analytics Pro", kind: "Product", amount: 2499, payment: "Refunded", subscription: "Cancelled", date: "12 Dec 2026", reviewed: true },
  ]);
  const [celebrations, setCelebrations] = useState([
    { id: "FEST-001", name: "New Year Celebration", occasion: "New Year", date: "2027-01-01", status: "Draft", theme: "Midnight Gold", gift: "Welcome bonus points", audience: "All active users", message: "A fresh year. A bigger future. Celebrate with Mission Agni.", banner: true, reward: true },
    { id: "FEST-002", name: "Republic Day Special", occasion: "Republic Day", date: "2027-01-26", status: "Planned", theme: "India Tricolour", gift: "Special digital greeting", audience: "All users", message: "Celebrating the spirit of India and the power of possibility.", banner: true, reward: false },
  ]);
  const [celebrationName, setCelebrationName] = useState("");
  const [editingCelebrationId, setEditingCelebrationId] = useState<string | null>(null);
  const [celebrationSearch, setCelebrationSearch] = useState("");
  const [celebrationOccasion, setCelebrationOccasion] = useState("Festival / Cultural");
  const [celebrationDate, setCelebrationDate] = useState("2027-03-04");
  const [celebrationTheme, setCelebrationTheme] = useState("Premium Celebration");
  const [celebrationGift, setCelebrationGift] = useState("Exclusive digital gift");
  const [celebrationAudience, setCelebrationAudience] = useState("All active users");
  const [celebrationMessage, setCelebrationMessage] = useState("");
  const [celebrationFilter, setCelebrationFilter] = useState("All");
  const [platformAccounts] = useState([
    { id: "meta", name: "Meta Business", detail: "Facebook & Instagram Ads", status: "Not connected", scope: "Campaigns, insights", visibility: "Owner only" },
    { id: "google", name: "Google Ads", detail: "Search, Display & YouTube", status: "Not connected", scope: "Campaigns, reporting", visibility: "Owner only" },
    { id: "linkedin", name: "LinkedIn Campaign Manager", detail: "B2B campaign analytics", status: "Not connected", scope: "Campaigns, insights", visibility: "Owner only" },
    { id: "tiktok", name: "TikTok Ads", detail: "Short-form video campaigns", status: "Not connected", scope: "Campaigns, reporting", visibility: "Owner only" },
  ]);
  const [platformFilter, setPlatformFilter] = useState("All");
  const [platformSearch, setPlatformSearch] = useState("");
  const [selectedPlatformId, setSelectedPlatformId] = useState<string | null>(null);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaUploading, setMediaUploading] = useState(false);
  const [mediaSearch, setMediaSearch] = useState("");
  const [mediaTypeFilter, setMediaTypeFilter] = useState("All");
  const [mediaUsage, setMediaUsage] = useState("General");
  const [mediaAlt, setMediaAlt] = useState("");
  const [mediaNotice, setMediaNotice] = useState("Media is stored privately in Supabase. Only authorised platform managers can access it.");
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);
  const maxMediaBytes = 5 * 1024 * 1024;
  const [contentReleases, setContentReleases] = useState<ContentRelease[]>([]);
  const [releaseSources, setReleaseSources] = useState<{ catalogue: { id: string; title: string; status: string }[]; media: { id: string; original_name: string; status: string }[] }>({ catalogue: [], media: [] });
  const [releaseLoading, setReleaseLoading] = useState(false);
  const [releaseError, setReleaseError] = useState("");
  const [releaseBusy, setReleaseBusy] = useState<string | null>(null);
  const [auditFilter, setAuditFilter] = useState("All");
  const [auditSearch, setAuditSearch] = useState("");
  const [auditEvents, setAuditEvents] = useState<AuditLogEvent[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState("");
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [orderFilter, setOrderFilter] = useState("All");
  const [orderSearch, setOrderSearch] = useState("");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [notificationFilter, setNotificationFilter] = useState("All");
  const [notificationCategory, setNotificationCategory] = useState("All categories");
  const [notificationPreferences, setNotificationPreferences] = useState({ security: true, system: true, team: true, content: true, email: false, inApp: true });
  const [categoryName, setCategoryName] = useState("");
  const [categoryType, setCategoryType] = useState("Product");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [categoryTypeFilter, setCategoryTypeFilter] = useState("All types");
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [showContentForm, setShowContentForm] = useState(false);
  const [contentName, setContentName] = useState("");
  const [contentType, setContentType] = useState("Product");
  const [contentDescription, setContentDescription] = useState("");
  const [editingContentId, setEditingContentId] = useState<string | null>(null);


  const active = navigation.find((item) => item.id === section)!;

  useEffect(() => {
    let active = true;
    async function checkConnections() {
      try {
        const [servicesResponse, authResponse] = await Promise.all([
          fetch("/api/v1/hub/services", { cache: "no-store", credentials: "same-origin" }),
          fetch("/api/v1/auth/me", { cache: "no-store", credentials: "same-origin" }),
        ]);
        const servicesPayload = await servicesResponse.json().catch(() => ({}));
        const authPayload = await authResponse.json().catch(() => ({}));
        if (!active) return;
        setBackendStatus(servicesResponse.ok && Array.isArray(servicesPayload.services) ? "connected" : "unavailable");
        setAuthStatus(authResponse.ok && authPayload.user ? "signed_in" : authResponse.status === 401 ? "signed_out" : "unavailable");
        setBackendError(servicesResponse.ok ? "" : (typeof servicesPayload.message === "string" ? servicesPayload.message : "The service API did not respond successfully."));
        setBackendCheckedAt(new Date().toISOString());
      } catch {
        if (!active) return;
        setBackendStatus("unavailable");
        setAuthStatus("unavailable");
        setBackendError("Mission Agni API could not be reached.");
        setBackendCheckedAt(new Date().toISOString());
      }
    }
    void checkConnections();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (section !== "website" && section !== "navigation") return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reflect the route-scoped request loading state before the fetch starts.
    setWebsiteLoading(true);
    setWebsiteError("");
    fetch("/api/v1/hub/website-settings", { cache: "no-store", credentials: "same-origin" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Website configuration could not be loaded.");
        return payload;
      })
      .then((payload) => {
        if (!active) return;
        const config = payload.draft || payload.published;
        if (config && typeof config === "object") {
          if (typeof config.siteTitle === "string") setSiteTitle(config.siteTitle);
          if (typeof config.logoText === "string") setLogoText(config.logoText);
          if (typeof config.ctaText === "string") setCtaText(config.ctaText);
          if (typeof config.siteDescription === "string") setSiteDescription(config.siteDescription);
          if (typeof config.banner === "string") setBanner(config.banner);
          if (Array.isArray(config.publicLinks)) setPublicLinks(config.publicLinks);
          if (Array.isArray(config.publicSections)) setPublicSections(config.publicSections);
        }
        setWebsiteLoaded(true);
      })
      .catch((error) => { if (active) setWebsiteError(error instanceof Error ? error.message : "Website configuration could not be loaded."); })
      .finally(() => { if (active) setWebsiteLoading(false); });
    return () => { active = false; };
  }, [section]);

  useEffect(() => {
    if (section !== "catalogue") return;
    let active = true;
    fetch("/api/v1/hub/catalogue", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Catalogue could not be loaded.");
        return Array.isArray(payload.items) ? payload.items : [];
      })
      .then((items) => {
        if (!active) return;
        setCatalogue(items.map((item: { id: string; title: string; item_type: string; description: string; status: string; is_featured: boolean }) => ({
          id: item.id, name: item.title, type: item.item_type, description: item.description || "",
          status: item.status === "published" ? "Published" : item.status === "archived" ? "Archived" : "Draft",
          archived: item.status === "archived", featured: item.is_featured === true,
        })));
      })
      .catch((error: unknown) => { if (active) setCatalogueError(error instanceof Error ? error.message : "Catalogue could not be loaded."); })
      .finally(() => { if (active) setCatalogueLoading(false); });
    return () => { active = false; };
  }, [section]);

  useEffect(() => {
    if (section !== "activity") return;
    let active = true;
    const loadAudit = async () => {
      await Promise.resolve();
      if (!active) return;
      setAuditLoading(true); setAuditError("");
      try {
        const response = await fetch("/api/v1/hub/audit?limit=100", { cache: "no-store" });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Audit history could not be loaded.");
        const rows = Array.isArray(payload.events) ? payload.events as Record<string, unknown>[] : [];
        if (active) setAuditEvents(rows.map(row => ({ id:String(row.id),event:String(row.event_type),category:String(row.event_category),actor:String(row.actor_role||"unknown")+(row.actor_id?" · "+String(row.actor_id).slice(0,8):" · system"),time:new Date(String(row.created_at)).toLocaleString(),outcome:String(row.outcome),action:String(row.action),target_table:String(row.target_table),target_id:String(row.target_id),changed_fields:Array.isArray(row.changed_fields)?row.changed_fields.map(String):[],before_data:row.before_data&&typeof row.before_data==="object"?row.before_data as Record<string,unknown>:null,after_data:row.after_data&&typeof row.after_data==="object"?row.after_data as Record<string,unknown>:null })));
      } catch (error) {
        if (active) setAuditError(error instanceof Error ? error.message : "Audit history could not be loaded.");
      } finally {
        if (active) setAuditLoading(false);
      }
    };
    void loadAudit();
    return () => { active = false; };
  }, [section]);

  useEffect(() => {
    if (section !== "history") return;
    let active = true;
    const loadHistory = async () => {
      await Promise.resolve();
      if (!active) return;
      setHistoryLoading(true); setHistoryError("");
      try {
        const response = await fetch("/api/v1/hub/releases?includeSnapshot=1", { cache: "no-store" });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Version history could not be loaded.");
        const rows = Array.isArray(payload.releases) ? payload.releases as ContentRelease[] : [];
        if (active) setContentReleases(rows);
      } catch (error) {
        if (active) setHistoryError(error instanceof Error ? error.message : "Version history could not be loaded.");
      } finally {
        if (active) setHistoryLoading(false);
      }
    };
    void loadHistory();
    return () => { active = false; };
  }, [section]);

  useEffect(() => {
    if (section !== "workflow") return;
    let active = true;
    Promise.all([
      fetch("/api/v1/hub/releases", { cache: "no-store" }),
      fetch("/api/v1/hub/catalogue", { cache: "no-store" }),
      fetch("/api/v1/hub/media", { cache: "no-store" }),
    ]).then(async ([releaseResponse, catalogueResponse, mediaResponse]) => {
      const [releasePayload, cataloguePayload, mediaPayload] = await Promise.all([
        releaseResponse.json().catch(() => ({})), catalogueResponse.json().catch(() => ({})), mediaResponse.json().catch(() => ({})),
      ]);
      if (!releaseResponse.ok) throw new Error(typeof releasePayload.message === "string" ? releasePayload.message : "Release queue could not be loaded.");
      if (!catalogueResponse.ok) throw new Error(typeof cataloguePayload.message === "string" ? cataloguePayload.message : "Catalogue sources could not be loaded.");
      if (!mediaResponse.ok) throw new Error(typeof mediaPayload.message === "string" ? mediaPayload.message : "Media sources could not be loaded.");
      if (!active) return;
      setContentReleases(Array.isArray(releasePayload.releases) ? releasePayload.releases : []);
      setReleaseSources({
        catalogue: Array.isArray(cataloguePayload.items) ? cataloguePayload.items.map((item: {id:string;title:string;status:string})=>({id:item.id,title:item.title,status:item.status})) : [],
        media: Array.isArray(mediaPayload.assets) ? mediaPayload.assets.map((item: {id:string;original_name:string;status:string})=>({id:item.id,original_name:item.original_name,status:item.status})) : [],
      });
    }).catch((error: unknown) => { if (active) setReleaseError(error instanceof Error ? error.message : "Release queue could not be loaded."); })
      .finally(() => { if (active) setReleaseLoading(false); });
    return () => { active = false; };
  }, [section]);

  async function createContentRelease(contentType: "catalogue" | "media", contentId: string) {
    setReleaseBusy(contentId); setReleaseError("");
    try {
      const response = await fetch("/api/v1/hub/releases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "create", contentType, contentId, changeSummary: "New content release" }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Release could not be created.");
      const refreshed = await fetch("/api/v1/hub/releases", { cache: "no-store" });
      const data = await refreshed.json().catch(() => ({}));
      if (!refreshed.ok) throw new Error("Release was created, but the queue could not refresh.");
      setContentReleases(Array.isArray(data.releases) ? data.releases : []);
    } catch (error) { setReleaseError(error instanceof Error ? error.message : "Release could not be created."); }
    finally { setReleaseBusy(null); }
  }

  async function runReleaseAction(releaseId: string, action: string) {
    setReleaseBusy(releaseId); setReleaseError("");
    try {
      const response = await fetch("/api/v1/hub/releases/" + releaseId, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Release action was rejected.");
      const refreshed = await fetch("/api/v1/hub/releases", { cache: "no-store" });
      const data = await refreshed.json().catch(() => ({}));
      if (!refreshed.ok) throw new Error("Action succeeded, but release queue could not refresh.");
      setContentReleases(Array.isArray(data.releases) ? data.releases : []);
    } catch (error) { setReleaseError(error instanceof Error ? error.message : "Release action was rejected."); }
    finally { setReleaseBusy(null); }
  }

  async function saveCatalogueItem() {
    if (contentName.trim().length < 2) { setNotice("Content name must contain at least 2 characters."); return; }
    setCatalogueSaving(true);
    try {
      const editing = editingContentId !== null;
      const response = await fetch(editing ? "/api/v1/hub/catalogue/" + editingContentId : "/api/v1/hub/catalogue", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: contentName.trim(), itemType: contentType.toLowerCase(), description: contentDescription.trim(), ...(!editing ? { status: "draft" } : {}) }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Catalogue item could not be saved.");
      const saved = payload.item;
      const next: CatalogueItem = { id: saved.id, name: saved.title, type: saved.item_type, description: saved.description || "", status: saved.status === "published" ? "Published" : saved.status === "archived" ? "Archived" : "Draft", archived: saved.status === "archived", featured: saved.is_featured === true };
      setCatalogue((items) => editing ? items.map((item) => item.id === next.id ? next : item) : [next, ...items]);
      setEditingContentId(null); setContentName(""); setContentDescription(""); setShowContentForm(false);
      setNotice(editing ? "Catalogue item saved to Supabase." : "New catalogue draft saved to Supabase.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Catalogue item could not be saved.");
    } finally { setCatalogueSaving(false); }
  }

  async function updateCatalogueItem(id: string, changes: Record<string, unknown>) {
    try {
      const response = await fetch("/api/v1/hub/catalogue/" + id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(changes) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Catalogue item could not be updated.");
      const saved = payload.item;
      const next: CatalogueItem = { id: saved.id, name: saved.title, type: saved.item_type, description: saved.description || "", status: saved.status === "published" ? "Published" : saved.status === "archived" ? "Archived" : "Draft", archived: saved.status === "archived", featured: saved.is_featured === true };
      setCatalogue((items) => items.map((item) => item.id === id ? next : item));
      setNotice("Catalogue change saved to Supabase.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Catalogue item could not be updated."); }
  }

  useEffect(() => {
    if (section !== "media") return;
    let active = true;
    fetch("/api/v1/hub/media", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Media library could not be loaded.");
        return Array.isArray(payload.assets) ? payload.assets as MediaAsset[] : [];
      })
      .then((assets) => { if (active) setMediaAssets(assets); })
      .catch((error: unknown) => { if (active) setMediaNotice(error instanceof Error ? error.message : "Media library could not be loaded."); })
      .finally(() => { if (active) setMediaLoading(false); });
    return () => { active = false; };
  }, [section]);

  async function uploadMediaAsset(file: File) {
    if (file.size < 1 || file.size > maxMediaBytes) { setMediaNotice("Choose an image up to 5 MB."); return; }
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
    if (!allowed.includes(file.type)) { setMediaNotice("Supported formats: JPEG, PNG, WebP, AVIF and GIF."); return; }
    setMediaUploading(true);
    setMediaNotice("Uploading securely to Supabase Storage…");
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("altText", mediaAlt.trim());
      form.set("category", mediaUsage);
      const response = await fetch("/api/v1/hub/media", { method: "POST", body: form });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Image upload failed.");
      const asset = payload.asset as MediaAsset;
      setMediaAssets((current) => [asset, ...current]);
      setSelectedMediaId(asset.id);
      setMediaAlt("");
      setMediaNotice("Image uploaded and saved to the private Supabase media library.");
    } catch (error) {
      setMediaNotice(error instanceof Error ? error.message : "Image upload failed.");
    } finally { setMediaUploading(false); }
  }

  async function updateMediaAsset(id: string, changes: Record<string, unknown>) {
    try {
      const response = await fetch("/api/v1/hub/media/" + id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(changes) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Media asset could not be updated.");
      const asset = payload.asset as MediaAsset;
      setMediaAssets((current) => current.map((item) => item.id === id ? asset : item));
      setMediaNotice("Media details saved to Supabase.");
    } catch (error) { setMediaNotice(error instanceof Error ? error.message : "Media asset could not be updated."); }
  }

  async function deleteMediaAsset(id: string) {
    try {
      const response = await fetch("/api/v1/hub/media/" + id, { method: "DELETE" });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Media asset could not be deleted.");
      setMediaAssets((current) => current.filter((item) => item.id !== id));
      if (selectedMediaId === id) setSelectedMediaId(null);
      setMediaNotice("Image and metadata deleted from Supabase Storage.");
    } catch (error) { setMediaNotice(error instanceof Error ? error.message : "Media asset could not be deleted."); }
  }

  const filteredServices = useMemo(() => services.filter((item) => (item.name + " " + item.category).toLowerCase().includes(search.toLowerCase())), [services, search]);

  function updateStatus(index: number, status: Status) {
    setServices((current) => current.map((service, i) => i === index ? { ...service, status } : service));
    setPublished(false);
  }

  async function saveWebsiteConfiguration(publish = false) {
    setWebsiteSaving(true); setWebsiteError(""); setNotice("");
    const config = { siteTitle, logoText, ctaText, siteDescription, banner, publicLinks, publicSections };
    try {
      const saved = await fetch("/api/v1/hub/website-settings", { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ config }) });
      const savedPayload = await saved.json().catch(() => ({}));
      if (!saved.ok) throw new Error(typeof savedPayload.message === "string" ? savedPayload.message : "Website draft could not be saved.");
      setWebsiteLoaded(true);
      if (publish) {
        const response = await fetch("/api/v1/hub/website-settings", { method: "POST", credentials: "same-origin" });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Draft saved, but publishing failed.");
        setPublished(true); setNotice("Website settings were saved and published successfully.");
      } else {
        setPublished(false); setNotice("Website draft saved to Supabase. It is not public until you publish it.");
      }
    } catch (error) { setWebsiteError(error instanceof Error ? error.message : "Website settings could not be saved."); }
    finally { setWebsiteSaving(false); }
  }

  function publishDraft() {
    setPublished(true);
    setNotice("Preview state marked as ready. Save and publish website changes from Website Control.");
  }

  function prepareInvitation() {
    const email = inviteEmail.trim().toLowerCase();
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      setNotice("Enter a valid recipient email before preparing the invitation.");
      return;
    }
    if (invitations.some((item) => item.email.toLowerCase() === email && item.status === "Pending")) {
      setNotice("A pending preview invitation already exists for this email.");
      return;
    }
    if (users.some((user) => user.email.toLowerCase() === email && user.status === "Active")) {
      setNotice("This email already belongs to an active preview user.");
      return;
    }
    setInvitations((items) => [{ id: `INV-${2401 + items.length}`, email, role: inviteRole, status: "Pending", expires: inviteExpiry, sentAt: "Just now · local preview" }, ...items]);
    setInviteEmail("");
    setNotice("Invitation prepared in this local preview only. No email, invitation link or account was created.");
  }

  function addPreviewUser() {
    const normalizedEmail = newUserEmail.trim().toLowerCase();
    if (!newUserName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setNotice("Enter a name and a valid email address to add this preview record.");
      return;
    }
    if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
      setNotice("A preview user with this email already exists.");
      return;
    }
    setUsers((items) => [...items, { id: `MA-${1000 + items.length + 1}`, name: newUserName.trim(), email: normalizedEmail, role: newUserRole, status: "Invited" }]);
    setNewUserName("");
    setNewUserEmail("");
    setNewUserRole("Normal User");
    setShowUserForm(false);
    setNotice("User record added to this local preview only. No account was created and no invitation was sent.");
  }

  return (
    <main id="owner-console-main" className="min-h-screen overflow-x-hidden bg-[#f4f6fa] text-slate-900">
      <a href="#owner-console-content" className="sr-only z-[100] rounded-lg bg-cyan-300 px-4 py-3 font-semibold text-slate-950 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to main content</a>
      <div className="flex min-h-screen">
        <aside className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-800 bg-[#101827] text-white transition-transform lg:static lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300 text-base font-black text-slate-950">A.</div>
            <div><p className="text-xs font-black tracking-[.15em]">MISSION AGNI</p><p className="mt-1 text-[9px] font-semibold tracking-[.16em] text-slate-400">OWNER CONSOLE</p></div>
            <button onClick={() => setMobileMenu(false)} className="ml-auto rounded-lg px-2 py-1 text-slate-400 lg:hidden" aria-label="Close menu">×</button>
          </div>
          <div className="border-b border-white/10 px-5 py-4"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-400/15 text-sm font-bold text-violet-200">VK</div><div><p className="text-xs font-semibold">Workspace Owner</p><p className="mt-1 text-[10px] text-slate-400">Full control · Prototype</p></div><span className="ml-auto h-2 w-2 rounded-full bg-amber-300" /></div></div>
          <nav aria-label="Owner Console modules" className="flex-1 overflow-y-auto px-3 py-5">
            {["Workspace", "Manage", "People", "Intelligence", "Security"].map((group) => <div key={group} className="mb-5"><p className="px-3 pb-2 text-[9px] font-bold uppercase tracking-[.18em] text-slate-500">{group}</p>{navigation.filter((item) => item.group === group).map((item) => <button key={item.id} onClick={() => { setSection(item.id); setMobileMenu(false); setNotice(""); }} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${section === item.id ? "bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-950/20" : "text-slate-400 hover:bg-white/[.06] hover:text-white"}`}><span className="w-5 text-center text-base">{item.icon}</span>{item.label}{section === item.id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-slate-900" />}</button>)}</div>)}
          </nav>
          <div className="border-t border-white/10 p-4"><Link href="/owner-access" className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5">← Owner access gateway</Link><p className="mt-3 px-1 text-[9px] text-slate-600">MISSION AGNI · PRIVATE WORKSPACE</p></div>
        </aside>

        {mobileMenu && <button className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden" onClick={() => setMobileMenu(false)} aria-label="Close navigation overlay" />}

        <section className="min-w-0 flex-1" aria-label="Owner Console workspace">
          <header className="sticky top-0 z-30 flex min-h-[68px] flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3 py-3 backdrop-blur sm:min-h-[76px] sm:px-7">
            <div className="flex items-center gap-3"><button onClick={() => setMobileMenu(true)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm lg:hidden" aria-label="Open menu">☰</button><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Mission Agni / Owner</p><h1 className="mt-1 text-base font-semibold tracking-tight">{active.label}</h1></div></div>
            <div className="flex items-center gap-1.5 sm:gap-3"><div className="relative hidden md:block"><input aria-label="Search all owner modules" value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} placeholder="Search admin modules…" className="h-9 w-52 rounded-xl border border-slate-200 bg-slate-50 px-3 pr-8 text-[11px] outline-none focus:border-cyan-500" />{globalSearch.trim() && <div className="absolute right-0 top-11 z-40 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">{navigation.filter((item) => (item.label + " " + item.group).toLowerCase().includes(globalSearch.toLowerCase())).slice(0,7).map((item) => <button key={item.id} onClick={() => { setSection(item.id); setGlobalSearch(""); setNotice(""); }} className="block w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50">{item.label}<span className="ml-2 text-[10px] font-normal text-slate-400">{item.group}</span></button>)}{navigation.every((item) => !(item.label + " " + item.group).toLowerCase().includes(globalSearch.toLowerCase())) && <p className="px-3 py-2 text-xs text-slate-500">No matching module found.</p>}<button onClick={() => setGlobalSearch("")} className="mt-1 w-full border-t border-slate-100 px-3 py-2 text-left text-[10px] font-semibold text-slate-400">Close search</button></div>}</div><Link href="/owner-console/profile" className="hidden rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 sm:inline-flex">Owner Profile</Link><span className="hidden rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-700 sm:inline-flex">PREVIEW MODE</span><button onClick={() => setNotice("Live website preview will be connected after the shared content configuration and secure persistence are implemented.")} className="hidden rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 sm:inline-flex">View site ↗</button><div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">VK</div></div>
          </header>

          <div className="border-b border-slate-200 bg-white px-3 py-3 md:hidden">
            <label htmlFor="owner-global-search-mobile" className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">Search admin modules</label>
            <div className="relative">
              <input id="owner-global-search-mobile" aria-label="Search all owner modules" value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} placeholder="Search modules…" className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-cyan-500" />
              {globalSearch.trim() && <div className="absolute left-0 right-0 top-12 z-40 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">{navigation.filter((item) => (item.label + " " + item.group).toLowerCase().includes(globalSearch.toLowerCase())).slice(0,7).map((item) => <button key={item.id} onClick={() => { setSection(item.id); setGlobalSearch(""); setNotice(""); }} className="flex min-h-11 w-full items-center rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50">{item.label}<span className="ml-2 text-[10px] font-normal text-slate-400">{item.group}</span></button>)}{navigation.every((item) => !(item.label + " " + item.group).toLowerCase().includes(globalSearch.toLowerCase())) && <p className="px-3 py-3 text-sm text-slate-500">No matching module found.</p>}</div>}
            </div>
          </div>

          <div id="owner-console-content" tabIndex={-1} className="mx-auto w-full max-w-[1440px] p-3 sm:p-5 lg:p-7">
            <div className={`mb-6 rounded-2xl border px-4 py-3 ${backendStatus === "connected" ? "border-emerald-200 bg-emerald-50" : backendStatus === "checking" ? "border-slate-200 bg-slate-50" : "border-rose-200 bg-rose-50"}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">Mission Agni connection status</p>
                  <p className="mt-1 text-[11px] leading-5 text-slate-700">
                    Backend API: <strong>{backendStatus === "connected" ? "Connected" : backendStatus === "checking" ? "Checking…" : "Unavailable"}</strong>
                    {" · "}Account: <strong>{authStatus === "signed_in" ? "Signed in" : authStatus === "signed_out" ? "Not signed in" : authStatus === "checking" ? "Checking…" : "Unavailable"}</strong>
                    {backendCheckedAt ? ` · Checked ${new Date(backendCheckedAt).toLocaleTimeString()}` : ""}
                  </p>
                  {backendError && <p className="mt-1 text-[10px] text-rose-800">{backendError}</p>}
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${backendStatus === "connected" ? "bg-emerald-100 text-emerald-800" : "bg-white text-slate-700"}`}>{backendStatus === "connected" ? "API ONLINE" : backendStatus === "checking" ? "CHECKING" : "API OFFLINE"}</span>
              </div>
              <p className="mt-2 text-[10px] leading-5 text-slate-700">Backend routes are present for the service directory, catalogue, private media, publishing workflow, audit log, notifications and integration registry. Website settings/navigation, category management, user invitations, orders, celebrations, support tickets, ad-platform OAuth and full infrastructure telemetry remain preview-only or require provider setup. Owner-only actions remain protected by server-side roles.</p>
            </div>

            {notice && <div role="status" className="mb-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-900">{notice}<button onClick={() => setNotice("")} className="float-right ml-3 font-bold">×</button></div>}

            {section === "overview" && <div>
              <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold text-cyan-700">OWNER WORKSPACE</p><h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Good to see you, Owner.</h2><p className="mt-2 max-w-2xl text-sm text-slate-500">Your central place to manage Mission Agni&apos;s public experience, content and service operations.</p></div><button onClick={() => setSection("website")} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800">Manage website <span className="ml-2">→</span></button></div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Website status" value="Operational" hint="Display status · prototype" /><Metric label="Service catalogue" value={String(services.length).padStart(2, "0")} hint="Sample entries loaded" /><Metric label="Draft changes" value={published ? "Ready" : "03"} hint={published ? "Local preview marked ready" : "Not published to live site"} /><Metric label="Security" value="Protected" hint="Real authentication pending" /></div>
              <div className="mt-7 grid gap-5 xl:grid-cols-[1.35fr_.65fr]"><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold">Workspace modules</h3><p className="mt-1 text-xs text-slate-500">Jump directly into an owner control area.</p></div><span className="text-[10px] font-semibold text-slate-400">10 MODULES</span></div><div className="mt-5 grid gap-3 sm:grid-cols-2">{navigation.filter((item) => item.id !== "overview").map((item) => <button key={item.id} onClick={() => setSection(item.id)} className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-cyan-200 hover:bg-cyan-50/40"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-lg text-slate-700 group-hover:bg-cyan-100">{item.icon}</span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold">{item.label}</span><span className="mt-1 block text-[10px] text-slate-400">Open management view</span></span><span className="text-slate-300">→</span></button>)}</div></div><div className="rounded-2xl bg-[#101827] p-5 text-white shadow-sm sm:p-6"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-cyan-200">Owner principle</p><h3 className="mt-4 text-xl font-semibold leading-snug">You control the experience.<br /><span className="text-cyan-200">Code stays protected.</span></h3><p className="mt-3 text-xs leading-6 text-slate-400">Manage words, banners, catalogue entries and availability here. Layout, application logic and backend security remain developer-controlled.</p><div className="mt-6 rounded-xl border border-white/10 bg-white/[.04] p-3"><p className="text-[10px] font-semibold text-slate-300">SAFE CHANGE FLOW</p><p className="mt-2 text-xs text-slate-400">Draft <span className="mx-1 text-cyan-200">→</span> Preview <span className="mx-1 text-cyan-200">→</span> Publish</p></div></div></div>
              <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-semibold">Service overview</h3><div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{services.map((service) => <div key={service.name} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-3"><div className="min-w-0"><p className="truncate text-xs font-semibold">{service.name}</p><p className="mt-1 text-[10px] text-slate-400">{service.category}</p></div><span className="shrink-0 rounded-full bg-white px-2 py-1 text-[9px] font-semibold text-slate-600 ring-1 ring-slate-200">{service.status}</span></div>)}</div></div>
            </div>}

            {section === "website" && <div className="max-w-4xl"><div className="mb-6"><h2 className="text-xl font-semibold">Public website content</h2><p className="mt-1 text-xs text-slate-500">Edit text and brand messaging without changing page layout or code.</p></div><div className="grid gap-5 lg:grid-cols-[1fr_.85fr]"><div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">{websiteError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{websiteError}</div>}<label className="block"><span className="text-xs font-semibold">Website title</span><input value={siteTitle} onChange={(e) => {setSiteTitle(e.target.value);setPublished(false);}} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-cyan-500" /></label><label className="block"><span className="text-xs font-semibold">Logo text / monogram</span><input value={logoText} maxLength={5} onChange={(e) => {setLogoText(e.target.value);setPublished(false);}} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-cyan-500" /><span className="mt-1 block text-[10px] text-slate-400">Text mark only; image/logo uploads are not connected.</span></label><label className="block"><span className="text-xs font-semibold">Website description</span><textarea value={siteDescription} onChange={(e) => {setSiteDescription(e.target.value);setPublished(false);}} rows={4} className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-cyan-500" /></label><label className="block"><span className="text-xs font-semibold">Homepage banner headline</span><input value={banner} onChange={(e) => {setBanner(e.target.value);setPublished(false);}} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-cyan-500" /></label><label className="block"><span className="text-xs font-semibold">Primary button label</span><input value={ctaText} onChange={(e) => {setCtaText(e.target.value);setPublished(false);}} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-cyan-500" /></label><div className="flex flex-wrap gap-2 pt-2"><button disabled={websiteSaving || websiteLoading} onClick={() => void saveWebsiteConfiguration(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 disabled:opacity-50">{websiteSaving ? "Saving…" : "Save draft"}</button><button disabled={websiteSaving || websiteLoading} onClick={() => void saveWebsiteConfiguration(true)} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{websiteSaving ? "Publishing…" : "Save & publish website"}</button></div></div><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold">UNIFIED WEBSITE PREVIEW</p><p className="mt-1 text-[10px] text-slate-500">One preview for brand, navigation and homepage visibility.</p></div><span className="rounded-full bg-cyan-50 px-2 py-1 text-[9px] font-bold text-cyan-800">{websiteLoaded ? "DATABASE SETTINGS" : websiteLoading ? "LOADING" : "NOT LOADED"}</span></div><div className="mt-3 flex gap-2"><button onClick={()=>setPreviewViewport("desktop")} className={`rounded-lg px-3 py-2 text-[10px] font-bold ${previewViewport==="desktop"?"bg-slate-950 text-white":"border border-slate-200 text-slate-600"}`}>Desktop preview</button><button onClick={()=>setPreviewViewport("mobile")} className={`rounded-lg px-3 py-2 text-[10px] font-bold ${previewViewport==="mobile"?"bg-slate-950 text-white":"border border-slate-200 text-slate-600"}`}>Mobile preview</button></div><div className={`mx-auto mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white transition-all ${previewViewport==="mobile"?"max-w-[290px]":"w-full"}`}><div className="flex items-center gap-2 border-b border-slate-100 px-3 py-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-300 text-[10px] font-black text-slate-950">{logoText || "A."}</span><p className="min-w-0 flex-1 truncate text-[9px] font-black tracking-[.14em] text-slate-800">{siteTitle.toUpperCase()}</p><span className="text-[9px] text-slate-400">☰</span></div><div className="border-b border-slate-100 px-3 py-2"><div className="flex flex-wrap gap-1.5">{publicLinks.filter((item)=>item.visible).map((item)=><span key={item.id} className="rounded-md bg-slate-100 px-2 py-1 text-[8px] font-semibold text-slate-600">{item.label}</span>)}{publicLinks.every((item)=>!item.visible)&&<span className="text-[9px] text-slate-400">No navigation links visible</span>}</div></div><div className="bg-[#101827] p-4 text-white"><h3 className="text-xl font-semibold">{banner || "Your headline"}</h3><p className="mt-2 text-xs leading-5 text-slate-300">{siteDescription}</p><div className="mt-5 inline-flex rounded-lg bg-cyan-300 px-3 py-2 text-[10px] font-bold text-slate-950">{ctaText || "Explore ecosystem"} →</div></div><div className="space-y-2 p-3">{publicSections.filter((item)=>item.visible).map((item)=><div key={item.id} className="rounded-lg border border-slate-100 p-3"><p className="text-[10px] font-semibold text-slate-800">{item.name}</p><p className="mt-1 text-[9px] leading-4 text-slate-500">{item.description}</p></div>)}{publicSections.every((item)=>!item.visible)&&<p className="text-[9px] text-slate-400">All homepage sections are hidden.</p>}</div><div className="border-t border-slate-100 px-3 py-3 text-[9px] text-slate-400">{siteTitle} · Preview footer</div></div><div className="mt-4 grid grid-cols-2 gap-2"><div className="rounded-lg bg-slate-50 p-3"><p className="text-[9px] font-semibold text-slate-400">VISIBLE MENU</p><p className="mt-1 text-sm font-semibold">{publicLinks.filter((item)=>item.visible).length} / {publicLinks.length}</p></div><div className="rounded-lg bg-slate-50 p-3"><p className="text-[9px] font-semibold text-slate-400">VISIBLE SECTIONS</p><p className="mt-1 text-sm font-semibold">{publicSections.filter((item)=>item.visible).length} / {publicSections.length}</p></div></div><div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3"><p className="text-[10px] font-semibold text-amber-900">Preview validation</p><p className="mt-1 text-[9px] leading-4 text-amber-800">{!siteTitle.trim()?"Website title is missing. ":""}{!banner.trim()?"Homepage headline is missing. ":""}{!siteDescription.trim()?"Website description is missing. ":""}{!ctaText.trim()?"Primary button label is missing. ":""}{publicLinks.every((item)=>!item.visible)?"All navigation links are hidden. ":""}{publicSections.every((item)=>!item.visible)?"All homepage sections are hidden. ":""}{siteTitle.trim()&&banner.trim()&&siteDescription.trim()&&ctaText.trim()&&publicLinks.some((item)=>item.visible)&&publicSections.some((item)=>item.visible)?"Core preview fields and visibility have no obvious gaps.":"Review the items above before release."}</p></div><p className="mt-3 text-[10px] leading-5 text-slate-400">This preview reflects your current database-backed website settings. Publishing updates the public brand content and visible menu links; layout and route structure remain code-controlled.</p></div></div></div>}

            {section === "navigation" && <div>
              <div className="mb-6"><h2 className="text-xl font-semibold">Navigation & section visibility</h2><p className="mt-1 text-xs text-slate-500">Choose which public menu links and homepage sections should be visible. Page layout and route structure remain code-controlled.</p></div>
              <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="text-sm font-semibold">Public navigation menu</h3><p className="mt-1 text-[10px] text-slate-500">Show or hide existing menu items.</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">{publicLinks.filter((item) => item.visible).length} / {publicLinks.length} visible</span></div>
                  <div className="space-y-2">{publicLinks.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-3"><div className="min-w-0"><p className="text-xs font-semibold">{item.label}</p><p className="mt-1 truncate text-[10px] text-slate-400">{item.href}</p></div><button onClick={() => { setPublicLinks((items) => items.map((entry) => entry.id === item.id ? { ...entry, visible: !entry.visible } : entry)); setPublished(false); }} className={`shrink-0 rounded-lg px-3 py-2 text-[10px] font-bold ${item.visible ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{item.visible ? "Visible" : "Hidden"}</button></div>)}</div>
                  <p className="mt-4 text-[10px] leading-5 text-slate-400">Only visibility is configurable here. Adding new routes, changing destinations or restructuring navigation requires a code review.</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="text-sm font-semibold">Homepage sections</h3><p className="mt-1 text-[10px] text-slate-500">Control visibility of existing content areas.</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">{publicSections.filter((item) => item.visible).length} / {publicSections.length} visible</span></div>
                  <div className="space-y-2">{publicSections.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-3"><div className="min-w-0"><p className="text-xs font-semibold">{item.name}</p><p className="mt-1 text-[10px] leading-4 text-slate-400">{item.description}</p></div><button onClick={() => { setPublicSections((items) => items.map((entry) => entry.id === item.id ? { ...entry, visible: !entry.visible } : entry)); setPublished(false); }} className={`shrink-0 rounded-lg px-3 py-2 text-[10px] font-bold ${item.visible ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{item.visible ? "Visible" : "Hidden"}</button></div>)}</div>
                  <p className="mt-4 text-[10px] leading-5 text-slate-400">These settings are loaded from and saved to the shared Mission Agni website configuration. Publish them to update the public homepage menu and brand content.</p>
                </div>
              </div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><strong>Safe publishing boundary:</strong> hiding a menu item here does not revoke access to its route or secure any data. Real access restrictions must be enforced by the server, not by navigation visibility.</div>
              <div className="mt-5 flex flex-wrap gap-2"><button disabled={websiteSaving || websiteLoading} onClick={() => void saveWebsiteConfiguration(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 disabled:opacity-50">{websiteSaving ? "Saving…" : "Save navigation draft"}</button><button disabled={websiteSaving || websiteLoading} onClick={() => void saveWebsiteConfiguration(true)} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{websiteSaving ? "Publishing…" : "Save & publish navigation"}</button></div>
            </div>}

            {section === "catalogue" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-semibold">Content catalogue</h2><p className="mt-1 text-xs text-slate-500">Manage real products, services, courses and tools stored in Supabase.</p></div><button onClick={() => { setEditingContentId(null); setContentName(""); setContentDescription(""); setShowContentForm((value) => !value); }} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">＋ {showContentForm ? "Close form" : "Add content"}</button></div>
              {catalogueError && <div role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{catalogueError}</div>}
              {showContentForm && <div className="mb-5 grid gap-3 rounded-2xl border border-cyan-200 bg-cyan-50/50 p-4 sm:grid-cols-2"><label className="text-xs font-semibold">Content name<input value={contentName} onChange={(event) => setContentName(event.target.value)} maxLength={120} placeholder="Enter a name" className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-normal" /></label><label className="text-xs font-semibold">Type<select value={contentType} onChange={(event) => setContentType(event.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-normal"><option>Product</option><option>Service</option><option>Course</option><option>Tool</option></select></label><label className="text-xs font-semibold sm:col-span-2">Description<textarea value={contentDescription} onChange={(event) => setContentDescription(event.target.value)} maxLength={2000} rows={2} placeholder="Short public description" className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-xs font-normal" /></label><div className="flex flex-wrap items-center gap-2 sm:col-span-2"><button disabled={catalogueSaving} onClick={() => void saveCatalogueItem()} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{catalogueSaving ? "Saving…" : editingContentId !== null ? "Save changes" : "Create draft"}</button><span className="text-[10px] text-slate-500">Saved to Supabase · role checks enforced by database policies</span></div></div>}
              <div className="mb-4 grid gap-3 sm:grid-cols-3"><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active entries</p><p className="mt-2 text-2xl font-semibold">{catalogue.filter((item) => !item.archived).length}</p></div><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Drafts</p><p className="mt-2 text-2xl font-semibold">{catalogue.filter((item) => item.status === "Draft").length}</p></div><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Archived</p><p className="mt-2 text-2xl font-semibold">{catalogue.filter((item) => item.archived).length}</p></div></div>
              {catalogueLoading ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">Loading saved catalogue records…</div> : catalogue.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><p className="text-sm font-semibold text-slate-700">No catalogue records yet</p><p className="mt-2 text-xs leading-5 text-slate-500">No demo items are shown. Add a real item when platform management access is enabled.</p></div> : <div className="space-y-3">{catalogue.map((item) => <div key={item.id} className={"rounded-2xl border border-slate-200 bg-white p-4 " + (item.archived ? "opacity-60" : "")}><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold">{item.name}</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600">{item.type}</span><span className="rounded-full bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-800">{item.status}</span>{item.featured && <span className="rounded-full bg-cyan-50 px-2 py-1 text-[9px] font-bold text-cyan-800">FEATURED</span>}</div><p className="mt-2 text-xs text-slate-500">{item.description || "No description added."}</p></div><div className="flex flex-wrap gap-2"><button onClick={() => { setContentName(item.name); setContentType(item.type[0].toUpperCase() + item.type.slice(1)); setContentDescription(item.description); setEditingContentId(item.id); setShowContentForm(true); }} disabled={item.archived} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700 disabled:opacity-40">Edit</button><button onClick={() => void updateCatalogueItem(item.id, { isFeatured: !item.featured })} disabled={item.archived} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700 disabled:opacity-40">{item.featured ? "★ Featured" : "☆ Feature"}</button><button onClick={() => void updateCatalogueItem(item.id, { status: item.status === "Published" ? "draft" : "published" })} disabled={item.archived} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700 disabled:opacity-40">{item.status === "Published" ? "Unpublish" : "Publish"}</button><button onClick={() => void updateCatalogueItem(item.id, { status: item.archived ? "draft" : "archived" })} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">{item.archived ? "Restore" : "Archive"}</button></div></div></div>)}</div>}
              <p className="mt-5 text-[10px] leading-5 text-slate-400">Published catalogue records are publicly readable. Draft, edit, publish and archive operations require a verified platform Owner or Manager role.</p>
            </div>}

            {section === "services" && <div><div className="mb-6"><h2 className="text-xl font-semibold">Service availability</h2><p className="mt-1 text-xs text-slate-500">Set the status and public message shown on each service card.</p></div><div className="mb-4 flex flex-wrap gap-2"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search services..." className="h-10 min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-cyan-500" /><button onClick={() => {setSearch("");setServices(initialServices);setPublished(false);}} className="rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600">Reset sample data</button></div><div className="space-y-3">{filteredServices.map((service) => {const index = services.findIndex((item) => item.name === service.name);return <div key={service.name} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_220px] sm:items-center"><div className="min-w-0"><p className="text-sm font-semibold">{service.name}</p><p className="mt-1 text-xs text-slate-500">{service.note} · {service.category}</p><label className="mt-3 block text-[10px] font-semibold text-slate-500">Public status message<input value={service.message} onChange={(e) => { setServices((items) => items.map((entry, i) => i === index ? { ...entry, message: e.target.value } : entry)); setPublished(false); }} placeholder="Message shown to visitors" className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal text-slate-700" /></label><label className="mt-2 block text-[10px] font-semibold text-slate-500">Expected launch date (optional)<input type="date" value={service.launchDate} onChange={(e) => { setServices((items) => items.map((entry, i) => i === index ? { ...entry, launchDate: e.target.value } : entry)); setPublished(false); }} className="mt-1 h-9 rounded-lg border border-slate-200 px-2.5 text-xs font-normal text-slate-700" /></label></div><div className="space-y-2"><select value={service.status} onChange={(e) => updateStatus(index, e.target.value as Status)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold outline-none focus:border-cyan-500">{statusOptions.map((status) => <option key={status}>{status}</option>)}</select><p className="text-[10px] text-slate-400">Public status preview only</p></div></div>})}</div><button onClick={publishDraft} className="mt-5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">Preview status changes</button></div>}

            {section === "team" && <div>
              <div className="mb-6"><h2 className="text-xl font-semibold">Team & role management</h2><p className="mt-1 text-xs text-slate-500">Define the intended module scope for each team role. Owner access is reserved and cannot be reassigned here.</p></div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{name:"Owner / Super Admin",desc:"Full owner control · protected",count:"1",tone:"bg-violet-50 text-violet-800"},{name:"Manager",desc:"Selected management modules",count:"0",tone:"bg-blue-50 text-blue-800"},{name:"Employee",desc:"Limited operational tasks",count:"0",tone:"bg-emerald-50 text-emerald-800"},{name:"Partner",desc:"Partner-approved workspace",count:"0",tone:"bg-amber-50 text-amber-800"}].map((role)=><div key={role.name} className="rounded-2xl border border-slate-200 bg-white p-5"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${role.tone}`}>{role.name}</span><p className="mt-5 text-2xl font-semibold">{role.count}</p><p className="mt-1 text-xs text-slate-500">{role.desc}</p></div>)}</div>
              <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4"><h3 className="text-sm font-semibold">Module access scope</h3><p className="mt-1 text-[10px] text-slate-500">Toggle the intended access scope for each role. This does not grant real permissions yet.</p></div>
                <div className="space-y-3">{[{id:"website",label:"Website content"},{id:"catalogue",label:"Products, services & catalogue"},{id:"services",label:"Service availability"},{id:"campaigns",label:"Campaign intelligence"},{id:"integrations",label:"Private integrations"},{id:"activity",label:"Activity log"},{id:"security",label:"Security center"}].map((module)=><div key={module.id} className="grid gap-2 border-b border-slate-100 pb-3 last:border-0 sm:grid-cols-[1fr_repeat(3,minmax(90px,120px))] sm:items-center"><p className="text-xs font-semibold">{module.label}</p>{(["Manager","Employee","Partner"] as const).map((role)=><label key={role} className="flex items-center gap-2 text-[10px] text-slate-500"><input type="checkbox" checked={rolePermissions[role].includes(module.id)} onChange={(event) => { setRolePermissions((current) => ({ ...current, [role]: event.target.checked ? [...current[role], module.id] : current[role].filter((id) => id !== module.id) })); setPublished(false); }} className="h-4 w-4 rounded border-slate-300 accent-slate-900" />{role}</label>)}</div>)}</div>
                <div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-violet-50 px-2.5 py-1 text-[9px] font-bold text-violet-700">Owner: fixed full access</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">Local preview only</span></div>
              </div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-900">Security rule: these selections are a planning preview, not access control. The backend must enforce every role, module and action permission. Owner cannot be deleted or demoted by another role.</div>
              <button onClick={() => setNotice("Team invitations are disabled in prototype mode. A trusted developer must provision the first Owner identity and implement server-enforced role permissions before team accounts are enabled.")} className="mt-5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">＋ Invite team member</button>
            </div>}

            {section === "users" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div><h2 className="text-xl font-semibold">User management</h2><p className="mt-1 text-xs text-slate-500">Review user profiles and preview account status controls.</p></div>
                <button type="button" onClick={() => setShowUserForm((value) => !value)} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">＋ {showUserForm ? "Close form" : "Add user"}</button>
              </div>
              <div className="mb-5 grid gap-3 sm:grid-cols-3">
                <Metric label="Total users" value={String(users.length)} hint="Sample workspace records" />
                <Metric label="Active accounts" value={String(users.filter((user) => user.status === "Active").length)} hint="Preview status only" />
                <Metric label="Invitations" value={String(users.filter((user) => user.status === "Invited").length)} hint="No email has been sent" />
              </div>
              {showUserForm && <div className="mb-5 rounded-2xl border border-cyan-200 bg-cyan-50/50 p-4">
                <h3 className="text-sm font-semibold">Add user record</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold">Full name<input value={newUserName} onChange={(event) => setNewUserName(event.target.value)} placeholder="Enter full name" className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold">Email address<input type="email" value={newUserEmail} onChange={(event) => setNewUserEmail(event.target.value)} placeholder="name@example.com" className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold sm:col-span-2">Initial role<select value={newUserRole} onChange={(event) => setNewUserRole(event.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-normal"><option>Normal User</option><option>Partner</option><option>Employee</option><option>Manager</option></select></label>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button type="button" onClick={addPreviewUser} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">Add preview record</button>
                  <span className="text-[10px] text-slate-500">Local only · no email or login created</span>
                </div>
              </div>}
              <div className="mb-4 flex flex-col gap-2 sm:flex-row">
                <input value={userSearch} onChange={(event) => setUserSearch(event.target.value)} placeholder="Search name, email or ID..." className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-cyan-500" />
                <select value={userRoleFilter} onChange={(event) => setUserRoleFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs"><option>All roles</option><option>Normal User</option><option>Partner</option><option>Employee</option><option>Manager</option><option>Owner</option></select>
              </div>
              <div className="space-y-3">
                {users.filter((user) => (user.name + " " + user.email + " " + user.id).toLowerCase().includes(userSearch.toLowerCase()) && (userRoleFilter === "All roles" || user.role === userRoleFilter)).map((user) => (
                  <div key={user.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2"><h3 className="text-xs font-semibold">{user.name}</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600">{user.id}</span><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600">{user.status}</span></div>
                        <p className="mt-1 break-all text-[10px] text-slate-500">{user.email}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select aria-label={`Role for ${user.name}`} value={user.role} onChange={(event) => { setUsers((items) => items.map((entry) => entry.id === user.id ? { ...entry, role: event.target.value } : entry)); setNotice("Role updated in this local preview only. Server permissions are not changed."); }} className="h-9 min-w-[130px] rounded-lg border border-slate-200 bg-white px-2 text-[10px] font-semibold"><option>Normal User</option><option>Partner</option><option>Employee</option><option>Manager</option><option>Owner</option></select>
                        <button type="button" onClick={() => setUsers((items) => items.map((entry) => entry.id === user.id ? { ...entry, status: entry.status === "Active" ? "Suspended" : "Active" } : entry))} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">{user.status === "Active" ? "Suspend preview" : "Activate preview"}</button>
                      </div>
                    </div>
                  </div>
                ))}
                {users.filter((user) => (user.name + " " + user.email + " " + user.id).toLowerCase().includes(userSearch.toLowerCase()) && (userRoleFilter === "All roles" || user.role === userRoleFilter)).length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">No users match this search.</div>}
              </div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">Prototype boundary: these are sample records. Adding a row does not create an account, send an invitation, suspend a login or grant permissions. Real identity and role enforcement must be implemented and tested server-side.</div>
            </div>}
            
            {section === "dashboards" && <div>
              <div className="mb-6"><p className="text-xs font-semibold text-cyan-700">ROLE WORKSPACES</p><h2 className="mt-2 text-xl font-semibold">Role-based dashboard previews</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">Preview the workspace each account type should see after a successful sign-in. These are illustrative screens; actual routing and access must be verified by the server.</p></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{[
                {role:"Owner",title:"Owner Control Center",desc:"Full platform overview, website content, services, team, integrations and security.",items:["Platform overview","Website & content controls","Users, roles & permissions","Private integrations","Security & audit"],tone:"violet"},
                {role:"Manager",title:"Operations Workspace",desc:"Manage only the modules and team scope assigned by the Owner.",items:["Assigned team overview","Assigned content queue","Service operations","Task & activity review"],tone:"blue"},
                {role:"Employee",title:"Team Workspace",desc:"Focused task view with only assigned tools and operational actions.",items:["My tasks","Assigned services","Work updates","Help & support"],tone:"cyan"},
                {role:"Partner",title:"Partner Dashboard",desc:"A restricted workspace for partner resources, referrals and approved activity.",items:["Partner profile","Assigned resources","Referral activity","Commission summary"],tone:"amber"},
                {role:"Normal User",title:"Personal Dashboard",desc:"A standard customer workspace with personal activity and available services.",items:["My account","Explore services","My activity","Help & support"],tone:"emerald"},
              ].map((item) => <div key={item.role} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold">{item.role}</span><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${item.tone === "violet" ? "bg-violet-50 text-violet-700" : item.tone === "blue" ? "bg-blue-50 text-blue-700" : item.tone === "cyan" ? "bg-cyan-50 text-cyan-700" : item.tone === "amber" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>PREVIEW</span></div><h3 className="mt-4 text-sm font-semibold">{item.title}</h3><p className="mt-2 min-h-[58px] text-[10px] leading-5 text-slate-500">{item.desc}</p><div className="mt-4 space-y-2">{item.items.map((entry) => <div key={entry} className="flex items-center gap-2 text-[10px] text-slate-600"><span className="h-1.5 w-1.5 rounded-full bg-slate-300" />{entry}</div>)}</div></div>)}</div>
              <div className="grid gap-5 xl:grid-cols-[1fr_1fr]"><div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-semibold">Dashboard access flow</h3><div className="mt-4 space-y-3">{["User signs in through the shared login system","Server validates identity, account status and role","Server loads only the permissions assigned to that account","User is routed to the matching dashboard","Every protected action is checked again on the server"].map((step,index)=><div key={step} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">{index+1}</span><p className="pt-1 text-[11px] leading-5 text-slate-600">{step}</p></div>)}</div></div><div className="rounded-2xl border border-amber-200 bg-amber-50 p-5"><h3 className="text-sm font-semibold text-amber-950">Security boundary</h3><p className="mt-2 text-[11px] leading-5 text-amber-900">Changing a dashboard or hiding a menu item is not security. The backend must deny unauthorized API requests even if someone manually opens a URL. Owner access must remain separately protected and cannot be granted by a user-editable profile field.</p><p className="mt-3 text-[10px] font-semibold text-amber-900">Prototype only · No real accounts, role routing or permissions changed.</p></div></div>
            </div>}

            {section === "categories" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold text-cyan-700">CONTENT ORGANIZATION</p><h2 className="mt-2 text-xl font-semibold">Category management</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">Organize Products, Services, Courses and Tools into clear categories. These categories are frontend preview records only.</p></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-[9px] font-bold text-amber-800">LOCAL PREVIEW</span></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-3"><Metric label="Total categories" value={String(categories.length)} hint="Preview records" /><Metric label="Active categories" value={String(categories.filter((item) => item.active).length)} hint="Visible in this preview" /><Metric label="Hidden categories" value={String(categories.filter((item) => !item.active).length)} hint="Not deleted" /></div>
              <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-sm font-semibold">{editingCategoryId === null ? "Create a category" : "Edit category"}</h3><p className="mt-1 text-[10px] text-slate-500">Choose the content type this category belongs to.</p></div>{editingCategoryId !== null && <button onClick={() => { setEditingCategoryId(null); setCategoryName(""); setCategoryDescription(""); setCategoryType("Product"); }} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold">Cancel edit</button>}</div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3"><label className="text-xs font-semibold">Category name<input value={categoryName} onChange={(event) => setCategoryName(event.target.value)} maxLength={50} placeholder="e.g. Marketing & Sales" className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal" /></label><label className="text-xs font-semibold">Content type<select value={categoryType} onChange={(event) => setCategoryType(event.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal"><option>Product</option><option>Service</option><option>Course</option><option>Tool</option></select></label><label className="text-xs font-semibold">Short description<input value={categoryDescription} onChange={(event) => setCategoryDescription(event.target.value)} maxLength={120} placeholder="What belongs here?" className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal" /></label></div>
                <button onClick={() => { const name = categoryName.trim(); if (!name) { setNotice("Enter a category name first."); return; } const duplicate = categories.some((item) => item.id !== editingCategoryId && item.type === categoryType && item.name.toLowerCase() === name.toLowerCase()); if (duplicate) { setNotice("A category with this name already exists for the selected content type."); return; } if (editingCategoryId === null) { setCategories((items) => [{ id: Math.max(0, ...items.map((item) => item.id)) + 1, name, type: categoryType, description: categoryDescription.trim(), active: true }, ...items]); setNotice("Category added to this local preview. It is not yet connected to the live catalogue."); } else { setCategories((items) => items.map((item) => item.id === editingCategoryId ? { ...item, name, type: categoryType, description: categoryDescription.trim() } : item)); setNotice("Category updated in this local preview only."); } setEditingCategoryId(null); setCategoryName(""); setCategoryDescription(""); setCategoryType("Product"); }} className="mt-4 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">{editingCategoryId === null ? "＋ Add category" : "Save category"}</button>
              </div>
              <div className="mb-3 flex flex-col gap-2 sm:flex-row"><input value={categorySearch} onChange={(event) => setCategorySearch(event.target.value)} placeholder="Search category name or description" className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs" /><select value={categoryTypeFilter} onChange={(event) => setCategoryTypeFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs"><option>All types</option><option>Product</option><option>Service</option><option>Course</option><option>Tool</option></select></div>
              <div className="space-y-3">{categories.filter((item) => (categoryTypeFilter === "All types" || item.type === categoryTypeFilter) && (item.name + " " + item.description).toLowerCase().includes(categorySearch.toLowerCase())).map((item) => <div key={item.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-xs font-semibold">{item.name}</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600">{item.type}</span><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${item.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{item.active ? "Active" : "Hidden"}</span></div><p className="mt-1 text-[10px] text-slate-500">{item.description || "No description added."}</p></div><div className="flex flex-wrap gap-2"><button onClick={() => { setEditingCategoryId(item.id); setCategoryName(item.name); setCategoryType(item.type); setCategoryDescription(item.description); }} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">Edit</button><button onClick={() => setCategories((items) => items.map((entry) => entry.id === item.id ? { ...entry, active: !entry.active } : entry))} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">{item.active ? "Hide" : "Show"}</button></div></div>)}
                {categories.filter((item) => (categoryTypeFilter === "All types" || item.type === categoryTypeFilter) && (item.name + " " + item.description).toLowerCase().includes(categorySearch.toLowerCase())).length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">No matching categories found.</div>}
              </div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">Safe-mode note: add, edit and hide actions update temporary browser state only. No database, live website or existing service routes are changed. Category deletion is intentionally omitted to avoid breaking content relationships; hide a category instead.</div>
            </div>}

            {section === "notifications" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold text-cyan-700">WORKSPACE ALERTS</p><h2 className="mt-2 text-xl font-semibold">Notifications center</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">Review owner alerts, security reminders, team updates and content activity in one place.</p></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-[9px] font-bold text-amber-800">SAMPLE NOTIFICATIONS</span></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-3"><Metric label="Total notifications" value={String(notifications.length)} hint="Preview items" /><Metric label="Unread" value={String(notifications.filter((item) => !item.read).length)} hint="Awaiting review" /><Metric label="High priority" value={String(notifications.filter((item) => item.priority === "High").length)} hint="Sample security alerts" /></div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div className="flex flex-wrap gap-2">{["All", "Unread", "Read"].map((filter) => <button key={filter} onClick={() => setNotificationFilter(filter)} className={`rounded-lg px-3 py-2 text-[10px] font-bold ${notificationFilter === filter ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{filter}</button>)}</div><select value={notificationCategory} onChange={(event) => setNotificationCategory(event.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>All categories</option><option>Security</option><option>System</option><option>Team</option><option>Content</option></select></div>
              <div className="mb-3 flex justify-end"><button onClick={() => setNotifications((items) => items.map((item) => ({ ...item, read: true })))} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-700">Mark all as read</button></div>
              <div className="space-y-3">{notifications.filter((item) => (notificationFilter === "All" || (notificationFilter === "Unread" ? !item.read : item.read)) && (notificationCategory === "All categories" || item.category === notificationCategory)).map((item) => <div key={item.id} className={`rounded-2xl border p-4 ${item.read ? "border-slate-200 bg-white" : "border-cyan-200 bg-cyan-50/40"}`}><div className="flex flex-col gap-3 sm:flex-row sm:items-start"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-xs font-semibold">{item.title}</h3>{!item.read && <span className="rounded-full bg-cyan-100 px-2 py-1 text-[9px] font-bold text-cyan-800">UNREAD</span>}<span className={`rounded-full px-2 py-1 text-[9px] font-bold ${item.priority === "High" ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-600"}`}>{item.priority}</span></div><p className="mt-2 text-[11px] leading-5 text-slate-600">{item.detail}</p><p className="mt-2 text-[9px] text-slate-400">{item.category} · {item.time}</p></div><div className="flex shrink-0 gap-2"><button onClick={() => setNotifications((items) => items.map((entry) => entry.id === item.id ? { ...entry, read: !entry.read } : entry))} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-700">{item.read ? "Mark unread" : "Mark read"}</button><button onClick={() => setNotifications((items) => items.filter((entry) => entry.id !== item.id))} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-500">Dismiss</button></div></div></div>)}
                {notifications.filter((item) => (notificationFilter === "All" || (notificationFilter === "Unread" ? !item.read : item.read)) && (notificationCategory === "All categories" || item.category === notificationCategory)).length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">No notifications match this filter.</div>}
              </div>
              <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-semibold">Notification preferences</h3><p className="mt-1 text-[10px] leading-5 text-slate-500">Choose which categories should appear in your future workspace notifications. These preferences are only local preview state.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{[{key:"security",label:"Security alerts",desc:"Owner access, OTP and account safety"},{key:"system",label:"System updates",desc:"Platform status and integration events"},{key:"team",label:"Team activity",desc:"Invitations and member changes"},{key:"content",label:"Content activity",desc:"Drafts, reviews and publishing events"}].map((item) => <label key={item.key} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"><span><span className="block text-xs font-semibold">{item.label}</span><span className="mt-1 block text-[10px] text-slate-500">{item.desc}</span></span><input type="checkbox" checked={notificationPreferences[item.key as "security" | "system" | "team" | "content"]} onChange={(event) => setNotificationPreferences((current) => ({ ...current, [item.key]: event.target.checked }))} className="h-4 w-4 accent-slate-900" /></label>)}</div><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs font-semibold">In-app notifications<input type="checkbox" checked={notificationPreferences.inApp} onChange={(event) => setNotificationPreferences((current) => ({ ...current, inApp: event.target.checked }))} className="h-4 w-4 accent-slate-900" /></label><label className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs font-semibold">Email notifications<input type="checkbox" checked={notificationPreferences.email} onChange={(event) => setNotificationPreferences((current) => ({ ...current, email: event.target.checked }))} className="h-4 w-4 accent-slate-900" /></label></div><p className="mt-3 text-[10px] text-slate-400">Email delivery is not configured; enabling this option does not send emails.</p></div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">Prototype boundary: sample alerts and preference toggles exist only in temporary browser state. No push notification, email, SMS or real activity monitoring is active. Production notifications need server-side event sources, owner/team authorization, delivery preferences and audit-safe delivery handling.</div>
            </div>}

            {section === "orders" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold text-cyan-700">COMMERCE OPERATIONS</p><h2 className="mt-2 text-xl font-semibold">Orders, payments & subscriptions</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">A single overview of customer orders, payment states and subscription status. Sensitive payment actions remain outside this frontend prototype.</p></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-[9px] font-bold text-amber-800">DEMO DATA · READ ONLY</span></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Orders shown" value={String(orders.length)} hint="Sample records" /><Metric label="Paid volume" value={`₹${orders.filter((o) => o.payment === "Paid").reduce((sum, o) => sum + o.amount, 0).toLocaleString("en-IN")}`} hint="Paid demo orders only" /><Metric label="Pending payments" value={String(orders.filter((o) => o.payment === "Pending").length)} hint="Requires payment provider check" /><Metric label="Active subscriptions" value={String(orders.filter((o) => o.subscription === "Active").length)} hint="Sample active states" /></div>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex flex-wrap gap-2">{["All", "Paid", "Pending", "Failed", "Refunded"].map((filter) => <button key={filter} onClick={() => setOrderFilter(filter)} className={`rounded-lg px-3 py-2 text-[10px] font-bold ${orderFilter === filter ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{filter}</button>)}</div><input value={orderSearch} onChange={(event) => setOrderSearch(event.target.value)} placeholder="Search order, customer or item..." className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs sm:max-w-xs" /></div>
              <div className="space-y-3">{orders.filter((o) => (orderFilter === "All" || o.payment === orderFilter) && [o.id, o.customer, o.email, o.item].some((v) => v.toLowerCase().includes(orderSearch.toLowerCase()))).map((order) => <div key={order.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold">{order.id}</span><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${order.payment === "Paid" ? "bg-emerald-50 text-emerald-700" : order.payment === "Pending" ? "bg-amber-50 text-amber-800" : order.payment === "Failed" ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-600"}`}>{order.payment}</span><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600">{order.subscription} subscription</span></div><p className="mt-2 text-xs font-semibold">{order.customer} <span className="font-normal text-slate-400">· {order.email}</span></p><p className="mt-1 text-[10px] text-slate-500">{order.item} · {order.kind} · {order.date}</p></div><div className="flex items-center justify-between gap-3 sm:justify-end"><span className="text-sm font-bold tabular-nums">₹{order.amount.toLocaleString("en-IN")}</span><button onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">{expandedOrder === order.id ? "Hide details" : "View details"}</button></div></div>{expandedOrder === order.id && <div className="grid gap-3 border-t border-slate-100 bg-slate-50 p-4 text-[10px] sm:grid-cols-3"><div><span className="text-slate-400">Order reference</span><p className="mt-1 font-semibold">{order.id}</p></div><div><span className="text-slate-400">Payment status</span><p className="mt-1 font-semibold">{order.payment}</p></div><div><span className="text-slate-400">Subscription state</span><p className="mt-1 font-semibold">{order.subscription}</p></div><div className="sm:col-span-3"><button onClick={() => setOrders((items) => items.map((entry) => entry.id === order.id ? { ...entry, reviewed: !entry.reviewed } : entry))} className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-bold text-slate-700">{order.reviewed ? "Mark as not reviewed" : "Mark as reviewed"}</button><span className="ml-3 text-slate-500">{order.reviewed ? "Reviewed in local preview" : "Not yet reviewed"}</span></div></div>}</div>)}
                {orders.filter((o) => (orderFilter === "All" || o.payment === orderFilter) && [o.id, o.customer, o.email, o.item].some((v) => v.toLowerCase().includes(orderSearch.toLowerCase()))).length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">No orders match this search or payment filter.</div>}
              </div>
              <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-semibold">Subscription overview</h3><p className="mt-1 text-[10px] leading-5 text-slate-500">Subscription states are shown for operational visibility. Renewal, cancellation, plan changes and billing adjustments are not executable here.</p><div className="mt-4 grid gap-3 sm:grid-cols-3">{["Active", "Cancelled", "—"].map((status) => <div key={status} className="rounded-xl bg-slate-50 p-4"><p className="text-[10px] text-slate-500">{status === "—" ? "No subscription" : status + " subscriptions"}</p><p className="mt-1 text-xl font-bold">{orders.filter((o) => o.subscription === status).length}</p></div>)}</div></div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">Important: every customer/order above is sample data stored only in temporary browser state. No real payment gateway, customer database or subscription provider is connected. Do not use this screen to approve refunds, capture payments or cancel real subscriptions. Production access requires verified server-side role permissions, provider-sourced records, immutable transaction logs and audited payment workflows.</div>
            </div>}

            {section === "celebrations" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold text-fuchsia-700">MISSION AGNI SIGNATURE EXPERIENCES</p><h2 className="mt-2 text-xl font-semibold">Festivals, celebrations & user rewards</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">Create memorable moments across the platform: festive themes, special greetings, digital gifts, community events and exclusive experiences.</p></div><span className="rounded-full bg-fuchsia-50 px-3 py-1.5 text-[9px] font-bold text-fuchsia-800">OWNER EXPERIENCE STUDIO</span></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Experiences" value={String(celebrations.length)} hint="Preview campaigns" /><Metric label="Drafts" value={String(celebrations.filter((x) => x.status === "Draft").length)} hint="Not visible publicly" /><Metric label="Planned" value={String(celebrations.filter((x) => x.status === "Planned").length)} hint="Awaiting approval" /><Metric label="Live experiences" value={String(celebrations.filter((x) => x.status === "Live").length)} hint="No real campaign is live" /></div>
              <div className="mb-6 grid gap-4 xl:grid-cols-[1.05fr_.95fr]"><div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-semibold">Create a special experience</h3><p className="mt-1 text-[10px] leading-5 text-slate-500">Build a festival moment, product anniversary, launch celebration or community event.</p><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold sm:col-span-2">Campaign / celebration name<input value={celebrationName} onChange={(e) => setCelebrationName(e.target.value)} placeholder="e.g. Diwali Lights of Possibility" className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal" /></label><label className="text-xs font-semibold">Occasion<select value={celebrationOccasion} onChange={(e) => setCelebrationOccasion(e.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal"><option>Festival / Cultural</option><option>National Day</option><option>Global Celebration</option><option>Mission Agni Anniversary</option><option>Product Launch</option><option>Community Milestone</option><option>Special Appreciation</option></select></label><label className="text-xs font-semibold">Schedule date<input type="date" value={celebrationDate} onChange={(e) => setCelebrationDate(e.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal" /></label><label className="text-xs font-semibold">Visual theme<select value={celebrationTheme} onChange={(e) => setCelebrationTheme(e.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal"><option>Premium Celebration</option><option>Midnight Gold</option><option>India Tricolour</option><option>Diwali Lights</option><option>Spring Bloom</option><option>Winter Aurora</option><option>Minimal Luxury</option></select></label><label className="text-xs font-semibold">Gift / reward<select value={celebrationGift} onChange={(e) => setCelebrationGift(e.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal"><option>Exclusive digital gift</option><option>Personalised greeting card</option><option>Bonus platform points (backend required)</option><option>Limited-time premium access (backend required)</option><option>Discount / promo code (backend required)</option><option>Exclusive learning resource</option><option>Community badge / certificate</option><option>No gift — celebration only</option></select></label><label className="text-xs font-semibold sm:col-span-2">Audience<select value={celebrationAudience} onChange={(e) => setCelebrationAudience(e.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal"><option>All active users</option><option>All users</option><option>New members</option><option>Premium members</option><option>Returning members</option><option>Selected community / segment</option></select></label><label className="text-xs font-semibold sm:col-span-2">Public message<textarea value={celebrationMessage} onChange={(e) => setCelebrationMessage(e.target.value)} placeholder="Write a warm, memorable message for your community..." rows={3} className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-xs font-normal" /></label></div><button onClick={() => { if (!celebrationName.trim()) { setNotice("Add a name before saving this celebration."); return; } if (!celebrationDate) { setNotice("Choose a schedule date before saving."); return; } if (editingCelebrationId) { setCelebrations((items) => items.map((item) => item.id === editingCelebrationId ? { ...item, name: celebrationName.trim(), occasion: celebrationOccasion, date: celebrationDate, theme: celebrationTheme, gift: celebrationGift, audience: celebrationAudience, message: celebrationMessage.trim() || "A special moment, made memorable with Mission Agni.", reward: celebrationGift !== "No gift — celebration only" } : item)); setNotice("Celebration updated in this local preview. It is not published."); } else { setCelebrations((items) => [{ id: "FEST-" + String(1001 + items.length).padStart(3, "0"), name: celebrationName.trim(), occasion: celebrationOccasion, date: celebrationDate, status: "Draft", theme: celebrationTheme, gift: celebrationGift, audience: celebrationAudience, message: celebrationMessage.trim() || "A special moment, made memorable with Mission Agni.", banner: true, reward: celebrationGift !== "No gift — celebration only" }, ...items]); setNotice("Celebration saved as a local draft. It has not been published or sent to users."); } setEditingCelebrationId(null); setCelebrationName(""); setCelebrationMessage(""); }} className="mt-4 w-full rounded-xl bg-slate-950 px-4 py-3 text-xs font-bold text-white">{editingCelebrationId ? "Save celebration changes" : "Save celebration draft"}</button></div>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-white"><div className="border-b border-white/10 px-5 py-4"><p className="text-[9px] font-bold uppercase tracking-[.2em] text-amber-300">Live experience preview</p><h3 className="mt-1 text-sm font-semibold">How your community moment could feel</h3></div><div className="p-5"><div className="rounded-2xl border border-amber-300/30 bg-gradient-to-br from-amber-300/20 via-fuchsia-500/10 to-cyan-400/10 p-5"><div className="text-3xl">✦ ✧ ✦</div><p className="mt-4 text-[9px] font-bold uppercase tracking-[.2em] text-amber-200">{celebrationOccasion}</p><h3 className="mt-2 text-xl font-bold">{celebrationName || "A Special Moment with Mission Agni"}</h3><p className="mt-2 text-xs leading-5 text-slate-200">{celebrationMessage || "Celebrate milestones, share joy and create a brighter future together."}</p><div className="mt-5 rounded-xl border border-white/15 bg-white/10 p-3"><p className="text-[9px] uppercase tracking-wider text-amber-200">Your special gift</p><p className="mt-1 text-xs font-semibold">{celebrationGift}</p></div><p className="mt-4 text-[9px] text-slate-300">Theme: {celebrationTheme} · {celebrationDate}</p></div><p className="mt-3 text-[9px] leading-4 text-slate-400">Visual concept only. The actual public website experience will require approved content integration and a tested publishing workflow.</p></div></div></div>
              <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="text-sm font-semibold">Celebration calendar & campaigns</h3><p className="mt-1 text-[10px] text-slate-500">Search, edit, duplicate, schedule and archive preview campaigns.</p></div><div className="flex flex-wrap gap-2"><input value={celebrationSearch} onChange={(e) => setCelebrationSearch(e.target.value)} placeholder="Search celebrations..." className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs sm:w-48" /><select value={celebrationFilter} onChange={(e) => setCelebrationFilter(e.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>All</option><option>Draft</option><option>Planned</option><option>Live</option><option>Archived</option></select></div></div>
              <div className="space-y-3">{celebrations.filter((x) => (celebrationFilter === "All" || x.status === celebrationFilter) && (x.name + " " + x.occasion + " " + x.audience).toLowerCase().includes(celebrationSearch.toLowerCase())).map((item) => <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-start"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h4 className="text-xs font-semibold">{item.name}</h4><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600">{item.id}</span><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${item.status === "Live" ? "bg-emerald-50 text-emerald-700" : item.status === "Planned" ? "bg-cyan-50 text-cyan-700" : "bg-amber-50 text-amber-800"}`}>{item.status}</span></div><p className="mt-2 text-[10px] text-slate-500">{item.occasion} · {item.date} · {item.audience}</p><p className="mt-1 text-[10px] text-slate-600">Theme: {item.theme} · Gift: {item.gift}</p><p className="mt-2 text-[10px] leading-5 text-slate-500">{item.message}</p></div><div className="flex flex-wrap gap-2"><button onClick={() => { setEditingCelebrationId(item.id); setCelebrationName(item.name); setCelebrationOccasion(item.occasion); setCelebrationDate(item.date); setCelebrationTheme(item.theme); setCelebrationGift(item.gift); setCelebrationAudience(item.audience); setCelebrationMessage(item.message); setNotice("Editing this campaign in the local draft form. Save changes to keep the preview update."); }} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">Edit</button><button onClick={() => setCelebrations((items) => [{ ...item, id: "FEST-" + String(1001 + items.length).padStart(3, "0"), name: item.name + " (Copy)", status: "Draft" }, ...items])} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">Duplicate</button><button onClick={() => setCelebrations((items) => items.map((x) => x.id === item.id ? { ...x, status: x.status === "Archived" ? "Draft" : "Archived" } : x))} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">{item.status === "Archived" ? "Restore" : "Archive"}</button><button onClick={() => setCelebrations((items) => items.map((x) => x.id === item.id ? { ...x, status: x.status === "Planned" ? "Draft" : "Planned" } : x))} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">{item.status === "Planned" ? "Move to draft" : "Mark planned"}</button></div></div></div>)}
                {celebrations.filter((x) => (celebrationFilter === "All" || x.status === celebrationFilter) && (x.name + " " + x.occasion + " " + x.audience).toLowerCase().includes(celebrationSearch.toLowerCase())).length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">No celebrations in this view.</div>}
              </div>
              <div className="mt-6 rounded-2xl border border-fuchsia-200 bg-fuchsia-50 p-4"><h3 className="text-xs font-semibold text-fuchsia-950">Make Mission Agni feel truly special</h3><div className="mt-3 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-white/80 p-3"><p className="text-[10px] font-bold">01 · Signature greetings</p><p className="mt-1 text-[10px] leading-5 text-slate-600">Personalised festive welcome, animated hero moments and beautifully designed digital greeting cards.</p></div><div className="rounded-xl bg-white/80 p-3"><p className="text-[10px] font-bold">02 · Surprise & delight gifts</p><p className="mt-1 text-[10px] leading-5 text-slate-600">Digital gifts, learning packs, reward points, badges and limited-time member perks — only after eligibility and budget rules are approved.</p></div><div className="rounded-xl bg-white/80 p-3"><p className="text-[10px] font-bold">03 · Community experiences</p><p className="mt-1 text-[10px] leading-5 text-slate-600">Challenges, celebration walls, founder messages, community milestones and special event pages.</p></div><div className="rounded-xl bg-white/80 p-3"><p className="text-[10px] font-bold">04 · Global celebration calendar</p><p className="mt-1 text-[10px] leading-5 text-slate-600">Plan Indian festivals, global observances, company anniversaries and product launches with timezone-aware scheduling.</p></div></div></div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">Safety boundary: this module stores preview drafts only. No public banner is published, no message is sent and no gift, discount, points, premium access or payment benefit is issued. Before real launch, the developer must add server-side scheduling, timezone handling, audience consent/preferences, reward eligibility, per-user limits, budget caps, expiry, fraud protection, delivery logs and rollback. Cultural and religious dates should be reviewed and confirmed for the target region before scheduling.</div>
            </div>}

            {section === "invitations" && <div>
              <div className="mb-6"><h2 className="text-xl font-semibold">Invitations & account access</h2><p className="mt-1 text-xs text-slate-500">Prepare role-based invitations and review preview access requests.</p></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-4">
                <Metric label="Total invitations" value={String(invitations.length)} hint="Preview records" />
                <Metric label="Pending" value={String(invitations.filter((item) => item.status === "Pending").length)} hint="Awaiting response" />
                <Metric label="Accepted" value={String(invitations.filter((item) => item.status === "Accepted").length)} hint="Preview only" />
                <Metric label="Expired / cancelled" value={String(invitations.filter((item) => item.status === "Expired" || item.status === "Cancelled").length)} hint="No access granted" />
              </div>
              <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-semibold">Create an invitation</h3>
                <p className="mt-1 text-[10px] leading-5 text-slate-500">Real invitations need server-issued expiring tokens and permission checks.</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <label className="text-xs font-semibold sm:col-span-3">Recipient email<input type="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} placeholder="colleague@example.com" className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold">Starting role<select value={inviteRole} onChange={(event) => setInviteRole(event.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs"><option>Employee</option><option>Manager</option><option>Partner</option><option>Normal User</option></select></label>
                  <label className="text-xs font-semibold">Invitation expiry<select value={inviteExpiry} onChange={(event) => setInviteExpiry(event.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs"><option>24 hours</option><option>3 days</option><option>7 days</option><option>14 days</option></select></label>
                  <div className="flex items-end"><button type="button" onClick={prepareInvitation} className="w-full rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">Prepare invitation</button></div>
                </div>
              </div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">Invitation activity</h3><select value={inviteFilter} onChange={(event) => setInviteFilter(event.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>All</option><option>Pending</option><option>Accepted</option><option>Expired</option><option>Cancelled</option></select></div>
              <div className="space-y-3">
                {invitations.filter((item) => inviteFilter === "All" || item.status === inviteFilter).map((item) => (
                  <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0"><p className="break-all text-xs font-semibold">{item.email}</p><p className="mt-1 text-[10px] text-slate-500">{item.id} · {item.role} · {item.expires}</p><p className="mt-1 text-[10px] text-slate-400">{item.sentAt} · {item.status}</p></div>
                      <div className="flex flex-wrap gap-2">
                        {item.status === "Pending" && <button type="button" onClick={() => setNotice("Resend is a visual preview only. No email was sent.")} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">Resend preview</button>}
                        {item.status === "Pending" && <button type="button" onClick={() => setInvitations((items) => items.map((entry) => entry.id === item.id ? { ...entry, status: "Cancelled" } : entry))} className="rounded-lg border border-rose-200 px-3 py-2 text-[10px] font-bold text-rose-700">Cancel</button>}
                        {item.status === "Expired" && <button type="button" onClick={() => setInvitations((items) => items.map((entry) => entry.id === item.id ? { ...entry, status: "Pending", expires: inviteExpiry, sentAt: "Renewed in local preview" } : entry))} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">Renew preview</button>}
                      </div>
                    </div>
                  </div>
                ))}
                {invitations.filter((item) => inviteFilter === "All" || item.status === inviteFilter).length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">No invitations in this status.</div>}
              </div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">Preview only: no access link is generated, no email is sent and no account is created. Server-side role checks remain mandatory.</div>
            </div>}
            
            {section === "permissions" && <div>
              <div className="mb-6"><h2 className="text-xl font-semibold">Detailed roles & permissions</h2><p className="mt-1 text-xs text-slate-500">Configure intended actions by role and module. Owner permissions are fixed and cannot be edited here.</p></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{[{name:"Owner",desc:"All modules · all actions",fixed:true},{name:"Manager",desc:"Selected operational controls"},{name:"Employee",desc:"Assigned day-to-day tasks"},{name:"Partner",desc:"Partner-approved workspace"},{name:"Normal User",desc:"Public user experience"}].map((role)=><div key={role.name} className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center justify-between gap-2"><h3 className="text-xs font-semibold">{role.name}</h3>{role.fixed && <span className="rounded-full bg-violet-50 px-2 py-1 text-[9px] font-bold text-violet-700">FIXED</span>}</div><p className="mt-2 text-[10px] leading-5 text-slate-500">{role.desc}</p></div>)}</div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-sm font-semibold">Permission editor</h3><p className="mt-1 text-[10px] text-slate-500">Select a role, then enable only the actions it should be allowed to perform.</p></div><select value={permissionRole} onChange={(event) => setPermissionRole(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold">{permissionRoles.map((role) => <option key={role}>{role}</option>)}</select></div>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="hidden grid-cols-[minmax(150px,1.5fr)_repeat(5,minmax(75px,1fr))] gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3 sm:grid"><span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Module</span>{permissionActions.map((action) => <span key={action} className="text-center text-[9px] font-bold uppercase tracking-wide text-slate-500">{action}</span>)}</div>{permissionModules.map((module) => <div key={module.id} className="grid grid-cols-2 gap-3 border-b border-slate-100 p-4 last:border-0 sm:grid-cols-[minmax(150px,1.5fr)_repeat(5,minmax(75px,1fr))] sm:items-center sm:gap-2"><div className="col-span-2 text-xs font-semibold sm:col-span-1">{module.label}</div>{permissionActions.map((action) => { const key = module.id + ":" + action; const enabled = permissionMatrix[permissionRole]?.includes(key) ?? false; return <label key={key} className="flex items-center gap-2 text-[10px] text-slate-600 sm:justify-center"><input type="checkbox" checked={enabled} onChange={(event) => setPermissionMatrix((current) => ({ ...current, [permissionRole]: event.target.checked ? [...(current[permissionRole] || []), key] : (current[permissionRole] || []).filter((item) => item !== key) }))} className="h-4 w-4 rounded border-slate-300 accent-slate-900" /><span className="sm:hidden">{action}</span></label>; })}</div>)}</div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Permission summary</h3><p className="mt-2 text-2xl font-semibold">{permissionMatrix[permissionRole]?.length ?? 0}</p><p className="text-[10px] text-slate-500">Enabled action permissions for {permissionRole}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Owner protection</h3><p className="mt-2 text-[11px] leading-5 text-slate-500">Owner retains full access. No other role can grant itself Owner status, change Owner credentials, delete or demote the Owner.</p></div></div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">Prototype boundary: permission selections are temporary frontend planning data. They do not grant or revoke real access. Before activation, the developer must map every action to server-side authorization checks, deny by default, protect the Owner role, and test direct API access—not just hide buttons in the UI.</div>
              <button onClick={() => setNotice("Permission matrix updated in this local preview only. No server permissions were changed.")} className="mt-4 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">Save preview configuration</button>
            </div>}

            {section === "media" && <div>
              <div className="mb-6"><h2 className="text-xl font-semibold">Media & assets</h2><p className="mt-1 text-xs text-slate-500">Upload and manage real media files in the private Mission Agni Supabase Storage bucket.</p></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-3"><Metric label="Stored assets" value={String(mediaAssets.length)} hint="Supabase database records" /><Metric label="Images" value={String(mediaAssets.filter((asset) => asset.mime_type.startsWith("image/")).length)} hint="Private Storage objects" /><Metric label="Maximum file size" value="5 MB" hint="Per image · quota-conscious" /></div>
              <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <h3 className="text-sm font-semibold">Upload a new asset</h3>
                  <label className="mt-4 flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-4 text-center hover:border-cyan-400">
                    <span className="text-2xl">＋</span><span className="mt-2 text-xs font-semibold">{mediaUploading ? "Uploading…" : "Choose image from device"}</span>
                    <span className="mt-1 text-[10px] text-slate-500">JPEG, PNG, WebP, AVIF or GIF · up to 5 MB</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" disabled={mediaUploading} className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadMediaAsset(file); event.target.value = ""; }} />
                  </label>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <label className="text-[10px] font-semibold text-slate-600">Intended use<select value={mediaUsage} onChange={(event) => setMediaUsage(event.target.value)} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs"><option>General</option><option>Website logo</option><option>Homepage banner</option><option>Product thumbnail</option><option>Service illustration</option><option>Festival campaign</option><option>Social media</option></select></label>
                    <label className="text-[10px] font-semibold text-slate-600">Alt text<input value={mediaAlt} onChange={(event) => setMediaAlt(event.target.value)} maxLength={250} placeholder="Describe the image" className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs" /></label>
                  </div>
                  <p role="status" className="mt-3 rounded-xl bg-slate-50 p-3 text-[10px] leading-5 text-slate-600">{mediaNotice}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-sm font-semibold">Storage & security</h3><div className="mt-3 space-y-3 text-[10px] leading-5 text-slate-600"><p>• Private bucket — files are not publicly accessible.</p><p>• Uploads require a verified Owner or Manager role.</p><p>• Images are limited to 5 MB and approved image formats.</p><p>• Preview links expire after one hour.</p><p>• No demo files or sample records are created.</p></div><div className="mt-4 rounded-xl border border-cyan-200 bg-cyan-50 p-3 text-[10px] leading-5 text-cyan-900">Only upload media that Mission Agni is authorised to use. Public publishing remains a separate approval step.</div></div>
              </div>
              <div className="mt-5 mb-4 flex flex-col gap-2 sm:flex-row"><input value={mediaSearch} onChange={(event) => setMediaSearch(event.target.value)} placeholder="Search asset name or alt text..." className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs" /><select value={mediaTypeFilter} onChange={(event) => setMediaTypeFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs"><option>All</option><option>Website logo</option><option>Homepage banner</option><option>Product thumbnail</option><option>Service illustration</option><option>Festival campaign</option><option>Social media</option><option>General</option></select></div>
              {mediaLoading ? <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">Loading your saved media assets…</div> : mediaAssets.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center"><p className="text-sm font-semibold">Your Supabase media library is empty</p><p className="mt-2 text-xs text-slate-500">No demo records are shown. Upload an approved image to store it securely.</p></div> : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{mediaAssets.filter((asset) => (asset.original_name + " " + asset.alt_text).toLowerCase().includes(mediaSearch.toLowerCase()) && (mediaTypeFilter === "All" || asset.category === mediaTypeFilter)).map((asset) => <div key={asset.id} className={"overflow-hidden rounded-2xl border bg-white " + (selectedMediaId === asset.id ? "border-cyan-500 ring-2 ring-cyan-100" : "border-slate-200")}><button onClick={() => setSelectedMediaId(asset.id)} className="block w-full text-left"><div className="flex h-40 items-center justify-center bg-slate-100 p-3">{asset.preview_url ? <Image src={asset.preview_url} alt={asset.alt_text} width={400} height={300} unoptimized className="max-h-full max-w-full object-contain" /> : <span className="text-[10px] text-slate-400">Preview unavailable</span>}</div><div className="p-3"><p className="truncate text-xs font-semibold">{asset.original_name}</p><p className="mt-1 text-[10px] text-slate-500">{asset.category} · {(asset.size_bytes / 1024).toFixed(0)} KB · {asset.status}</p><p className="mt-1 truncate text-[10px] text-slate-400">{asset.alt_text || "No alt text provided"}</p></div></button><div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3 py-2"><select value={asset.status} onChange={(event) => void updateMediaAsset(asset.id, { status: event.target.value })} className="min-w-0 rounded-lg border border-slate-200 px-2 py-1 text-[10px]"><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select><button onClick={() => void deleteMediaAsset(asset.id)} className="rounded-lg px-2 py-1 text-[10px] font-semibold text-rose-600">Delete</button></div></div>)}</div>}
              {mediaAssets.length > 0 && mediaAssets.filter((asset) => (asset.original_name + " " + asset.alt_text).toLowerCase().includes(mediaSearch.toLowerCase()) && (mediaTypeFilter === "All" || asset.category === mediaTypeFilter)).length === 0 && <p className="rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">No assets match this filter.</p>}
            </div>}

            {section === "integrations" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div><p className="text-xs font-semibold text-cyan-700">PRIVATE OWNER WORKSPACE</p><h2 className="mt-2 text-xl font-semibold">Advertising platform accounts</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">Manage Mission Agni&apos;s private ad account connections here. These accounts must never be exposed to public users.</p></div>
                <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[9px] font-bold text-amber-800">OWNER ONLY · DEMO</span>
              </div>
              <div className="mb-5 grid gap-3 sm:grid-cols-3">
                <Metric label="Platforms listed" value={String(platformAccounts.length)} hint="Connector options" />
                <Metric label="Connected" value={String(platformAccounts.filter((platform) => platform.status === "Connected").length)} hint="No live credentials" />
                <Metric label="Awaiting setup" value={String(platformAccounts.filter((platform) => platform.status !== "Connected").length)} hint="Demo connection state" />
              </div>
              <div className="mb-4 flex flex-col gap-2 sm:flex-row">
                <input value={platformSearch} onChange={(event) => setPlatformSearch(event.target.value)} placeholder="Search ad platforms..." className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs" />
                <div className="flex flex-wrap gap-2">{["All", "Connected", "Not connected"].map((filter) => <button type="button" key={filter} onClick={() => setPlatformFilter(filter)} className={`rounded-lg px-3 py-2 text-[10px] font-bold ${platformFilter === filter ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{filter}</button>)}</div>
              </div>
              <div className="space-y-3">
                {platformAccounts.filter((platform) => (platformFilter === "All" || platform.status === platformFilter) && (platform.name + " " + platform.detail + " " + platform.scope).toLowerCase().includes(platformSearch.toLowerCase())).map((platform) => (
                  <div key={platform.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold">{platform.id === "linkedin" ? "in" : platform.id === "meta" ? "M" : platform.id === "google" ? "G" : "T"}</span><div className="min-w-0"><h3 className="text-xs font-semibold">{platform.name}</h3><p className="mt-1 text-[10px] text-slate-500">{platform.detail}</p><p className="mt-1 text-[9px] text-slate-400">Access scope: {platform.scope} · Visibility: {platform.visibility}</p></div></div>
                      <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">{platform.status}</span><button type="button" onClick={() => setSelectedPlatformId(selectedPlatformId === platform.id ? null : platform.id)} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">{selectedPlatformId === platform.id ? "Hide scope" : "View scope"}</button><button type="button" onClick={() => setNotice("Secure OAuth connection is not implemented. No permissions were requested and no account was connected.")} className="rounded-lg bg-slate-950 px-3 py-2 text-[10px] font-bold text-white">Connection setup</button></div>
                    </div>
                    {selectedPlatformId === platform.id && <div className="mt-4 rounded-xl border border-cyan-200 bg-cyan-50 p-4"><p className="text-[9px] font-bold uppercase tracking-wider text-cyan-800">Permission scope review</p><h4 className="mt-1 text-sm font-semibold">{platform.name}</h4><p className="mt-2 text-[10px] leading-5 text-slate-600">Proposed access: {platform.scope}. Visibility: {platform.visibility}. Status: {platform.status}.</p><p className="mt-2 text-[10px] leading-5 text-slate-600">Before connecting, verify provider OAuth, minimum scopes, business ownership, token encryption, revocation and audit logging.</p></div>}
                  </div>
                ))}
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Credential protection</h3><p className="mt-2 text-[10px] leading-5 text-slate-500">OAuth tokens must be encrypted server-side, access-scoped, refreshable and revocable. Never paste API keys or tokens into this page.</p></div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Public-user boundary</h3><p className="mt-2 text-[10px] leading-5 text-slate-500">Public users may select only their own authorised ad accounts through a separate secure flow. Mission Agni owner accounts remain private.</p></div>
              </div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">Prototype only: no OAuth, account connection, credential storage or live campaign access is active. Real integration requires provider-approved OAuth, server-side token vaulting, least-privilege scopes, consent, reconnect/revoke flows and audit logging.</div>
            </div>}
            
            {section === "campaigns" && <div><div className="mb-6"><h2 className="text-xl font-semibold">Campaign intelligence</h2><p className="mt-1 text-xs text-slate-500">Owner view for campaign analytics and connected platform research.</p></div><div className="grid gap-3 sm:grid-cols-3"><Metric label="Ad platforms" value="04" hint="Potential integrations" /><Metric label="Campaigns" value="—" hint="Awaiting account connection" /><Metric label="Performance data" value="—" hint="No live data loaded" /></div><div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6"><div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50"><div className="text-center"><p className="text-sm font-semibold text-slate-700">Campaign analytics workspace</p><p className="mt-2 text-xs text-slate-400">Connect approved accounts to view performance trends.</p></div></div><button onClick={() => setNotice("Campaign connectors are not enabled in this prototype. Existing campaign management routes and backend remain untouched.")} className="mt-4 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700">Integration setup information</button></div></div>}

            {section === "activity" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold text-cyan-700">LIVE DATABASE · APPEND-ONLY</p><h2 className="mt-2 text-xl font-semibold">Activity & audit log</h2><p className="mt-1 max-w-2xl text-xs text-slate-500">Server-recorded changes to catalogue, media, publishing releases and service records. Sensitive fields are excluded from audit snapshots.</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[9px] font-bold text-emerald-800">SUPABASE CONNECTED</span></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-3"><Metric label="Events loaded" value={String(auditEvents.length)} hint="Latest 100 database events" /><Metric label="Publishing events" value={String(auditEvents.filter(x=>x.category==="Publishing").length)} hint="Release lifecycle" /><Metric label="Content & media" value={String(auditEvents.filter(x=>x.category==="Content"||x.category==="Media").length)} hint="Persisted changes" /></div>
              {auditError&&<div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{auditError}</div>}
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex flex-wrap gap-2">{["All","Content","Media","Publishing","System"].map(f=><button key={f} onClick={()=>setAuditFilter(f)} className={`rounded-lg px-3 py-2 text-[10px] font-bold ${auditFilter===f?"bg-slate-950 text-white":"border border-slate-200 bg-white text-slate-600"}`}>{f}</button>)}</div><input value={auditSearch} onChange={e=>setAuditSearch(e.target.value)} placeholder="Search events, target, actor..." className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs sm:max-w-xs" /></div>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="hidden grid-cols-[1.4fr_1fr_1fr_auto] gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-slate-400 sm:grid"><span>Event / target</span><span>Actor</span><span>Time</span><span>Outcome</span></div>{auditLoading?<div className="p-8 text-center text-xs text-slate-500">Loading live audit events…</div>:auditEvents.filter(x=>(auditFilter==="All"||x.category===auditFilter)&&[x.id,x.event,x.actor,x.category,x.target_id,x.target_table].some(v=>v.toLowerCase().includes(auditSearch.toLowerCase()))).map(item=><details key={item.id} className="border-b border-slate-100 last:border-0"><summary className="grid cursor-pointer list-none gap-2 px-4 py-4 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-center sm:gap-3"><div><p className="text-xs font-semibold">{item.event}</p><p className="mt-1 break-all text-[9px] text-slate-400">{item.target_table} · {item.target_id}</p></div><p className="text-[10px] text-slate-500">{item.actor}</p><p className="text-[10px] text-slate-500">{item.time}</p><span className="w-fit rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-700">{item.outcome}</span></summary><div className="grid gap-3 bg-slate-50 px-4 py-3 text-[10px] sm:grid-cols-2"><div><p className="font-semibold text-slate-700">Changed fields</p><p className="mt-1 break-words text-slate-500">{item.changed_fields.join(", ")||"No field list recorded"}</p><p className="mt-2 font-semibold text-slate-700">Action</p><p className="mt-1 text-slate-500">{item.action}</p></div><div><p className="font-semibold text-slate-700">Before / after snapshot</p><pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-white p-2 text-[9px] text-slate-500">{JSON.stringify({before:item.before_data,after:item.after_data},null,2)}</pre></div></div></details>)}{!auditLoading&&auditEvents.filter(x=>(auditFilter==="All"||x.category===auditFilter)&&[x.id,x.event,x.actor,x.category,x.target_id,x.target_table].some(v=>v.toLowerCase().includes(auditSearch.toLowerCase()))).length===0&&<div className="p-8 text-center text-xs text-slate-500">No real database events match this filter.</div>}</div>
              <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Audit integrity & limitations</h3><div className="mt-3 grid gap-3 sm:grid-cols-2"><p className="text-[10px] leading-5 text-slate-500">• Database triggers write events inside the same transaction as each data change.<br/>• Authenticated users cannot insert, update or delete audit rows.<br/>• Read access is restricted to platform Owner / Manager.</p><p className="text-[10px] leading-5 text-slate-500">• Passwords, tokens, OTPs, email, phone, payment data and media storage paths are excluded.<br/>• This log covers the instrumented Supabase tables only; failed login attempts and external OAuth provider events need separate security-event instrumentation.</p></div></div>
            </div>}

            {section === "history" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold text-cyan-700">DATABASE-BACKED VERSION CONTROL</p><h2 className="mt-2 text-xl font-semibold">Version history & safe rollback</h2><p className="mt-1 max-w-2xl text-xs text-slate-500">Every saved release is a numbered snapshot. Rollback never overwrites live content: it creates a new draft that must pass review and Owner approval.</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[9px] font-bold text-emerald-800">PERSISTENT HISTORY</span></div>
              {historyError&&<div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{historyError}</div>}
              <div className="mb-5 grid gap-3 sm:grid-cols-3"><Metric label="Saved versions" value={String(contentReleases.length)} hint="Supabase release snapshots" /><Metric label="Published versions" value={String(contentReleases.filter(x=>x.status==="published").length)} hint="Live history" /><Metric label="Rollback drafts" value={String(contentReleases.filter(x=>x.change_summary.toLowerCase().includes("rollback")).length)} hint="Awaiting review" /></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Version timeline</h3><p className="mt-1 text-[10px] text-slate-500">Latest versions are shown first. Choose an older snapshot to create a safe rollback draft.</p>
                {historyLoading?<p className="py-8 text-center text-xs text-slate-500">Loading saved versions…</p>:contentReleases.length===0?<p className="py-8 text-center text-xs text-slate-500">No saved release versions yet. Create a draft in Publishing Workflow to begin persistent version history.</p>:<div className="mt-4 space-y-3">{[...contentReleases].sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime()).map(version=><article key={version.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-semibold">{version.content_type==="catalogue"?"Catalogue":"Media"} · Version {version.version_number}</p><p className="mt-1 break-all text-[9px] text-slate-400">{version.content_id} · {new Date(version.created_at).toLocaleString()}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-[9px] font-bold uppercase text-slate-700">{version.status}</span></div><p className="mt-2 text-[10px] text-slate-600">{version.change_summary||"No release note supplied."}</p><details className="mt-3"><summary className="cursor-pointer text-[10px] font-semibold text-slate-600">Inspect saved snapshot</summary><pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-slate-50 p-3 text-[9px] text-slate-500">{JSON.stringify(version.snapshot||{},null,2)}</pre></details><div className="mt-3 flex flex-wrap items-center gap-2"><button disabled={!!releaseBusy} onClick={async()=>{setReleaseBusy(version.id);setHistoryError("");try{const response=await fetch("/api/v1/hub/releases",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"rollback_draft",sourceReleaseId:version.id,changeSummary:"Rollback draft copied from version "+version.version_number})});const payload=await response.json().catch(()=>({}));if(!response.ok)throw new Error(typeof payload.message==="string"?payload.message:"Rollback draft could not be created.");const refreshed=await fetch("/api/v1/hub/releases?includeSnapshot=1",{cache:"no-store"});const data=await refreshed.json().catch(()=>({}));if(!refreshed.ok)throw new Error("Draft created but version history could not refresh.");setContentReleases(Array.isArray(data.releases)?data.releases:[]);setHistoryError("Rollback draft created. Live content is unchanged; review and Owner approval are required before publishing.");}catch(error){setHistoryError(error instanceof Error?error.message:"Rollback draft could not be created.");}finally{setReleaseBusy(null);}}} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold disabled:opacity-40">{releaseBusy===version.id?"Creating draft…":"Create rollback draft"}</button><span className="text-[9px] text-slate-400">No direct live overwrite</span></div></article>)}</div>}
              </div>
            </div>}

            {section === "workflow" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold text-cyan-700">CONTENT GOVERNANCE · LIVE DATABASE</p><h2 className="mt-2 text-xl font-semibold">Content release pipeline</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">Real Supabase-backed release records, approval gates and immutable event history. Preview is private; only an approved Owner action can publish.</p></div><span className="rounded-full bg-cyan-50 px-3 py-1.5 text-[9px] font-bold text-cyan-800">DATABASE CONNECTED</span></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Release records" value={String(contentReleases.length)} hint="Supabase persisted" /><Metric label="Draft / Preview" value={String(contentReleases.filter(x=>x.status==="draft"||x.status==="preview").length)} hint="Awaiting review" /><Metric label="Approved" value={String(contentReleases.filter(x=>x.status==="approved").length)} hint="Owner approval recorded" /><Metric label="Published" value={String(contentReleases.filter(x=>x.status==="published").length)} hint="Live content releases" /></div>
              <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Release stages</h3><div className="mt-4 grid gap-2 sm:grid-cols-5">{[{n:"01",t:"Draft",d:"Immutable source snapshot"},{n:"02",t:"Review",d:"Manager submits changes"},{n:"03",t:"Preview",d:"Private review copy"},{n:"04",t:"Approval",d:"Owner approval required"},{n:"05",t:"Publish",d:"Atomic live update + audit"}].map(x=><div key={x.n} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-bold text-cyan-700">{x.n}</p><p className="mt-2 text-xs font-semibold">{x.t}</p><p className="mt-1 text-[10px] leading-5 text-slate-500">{x.d}</p></div>)}</div></div>
              {releaseError && <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{releaseError}</div>}
              <div className="mb-5 grid gap-4 xl:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Create release from saved catalogue content</h3><p className="mt-1 text-[10px] text-slate-500">No sample records. Only real Supabase catalogue rows appear here.</p><div className="mt-3 space-y-2">{releaseSources.catalogue.map(item=><div key={item.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 p-3"><div className="min-w-0"><p className="truncate text-xs font-semibold">{item.title}</p><p className="mt-1 text-[10px] text-slate-400">{item.status}</p></div><button disabled={!!releaseBusy} onClick={()=>createContentRelease("catalogue",item.id)} className="shrink-0 rounded-lg bg-slate-950 px-3 py-2 text-[10px] font-bold text-white disabled:opacity-40">{releaseBusy===item.id?"Creating…":"Create draft"}</button></div>)}{releaseSources.catalogue.length===0&&<p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">No catalogue records available yet.</p>}</div></div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Create release from private media</h3><p className="mt-1 text-[10px] text-slate-500">Media assets remain private until the Owner approves and publishes.</p><div className="mt-3 space-y-2">{releaseSources.media.map(item=><div key={item.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 p-3"><div className="min-w-0"><p className="truncate text-xs font-semibold">{item.original_name}</p><p className="mt-1 text-[10px] text-slate-400">{item.status}</p></div><button disabled={!!releaseBusy} onClick={()=>createContentRelease("media",item.id)} className="shrink-0 rounded-lg bg-slate-950 px-3 py-2 text-[10px] font-bold text-white disabled:opacity-40">{releaseBusy===item.id?"Creating…":"Create draft"}</button></div>)}{releaseSources.media.length===0&&<p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">No media assets available yet.</p>}</div></div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-xs font-semibold">Release queue & audit timeline</h3><p className="mt-1 text-[10px] text-slate-500">Each action is checked by database functions against the signed-in user&apos;s app_metadata role.</p></div><button onClick={()=>setSection("catalogue")} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold">Manage catalogue</button></div>
                {releaseLoading?<p className="py-8 text-center text-xs text-slate-500">Loading live release records…</p>:contentReleases.length===0?<p className="py-8 text-center text-xs text-slate-500">No release records yet. Create a draft from a real catalogue item or media asset above.</p>:<div className="mt-4 space-y-3">{contentReleases.map(release=><article key={release.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-semibold">{release.content_type==="catalogue"?"Catalogue item":"Media asset"} · v{release.version_number}</p><p className="mt-1 text-[10px] text-slate-400">ID {release.content_id} · Updated {new Date(release.updated_at).toLocaleString()}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase text-slate-700">{release.status}</span></div><p className="mt-3 text-[10px] text-slate-600">{release.change_summary || "No change summary provided."}</p>
                  {release.snapshot&&<div className="mt-3 rounded-lg bg-slate-50 p-3"><p className="text-[10px] font-semibold">Private release snapshot</p><p className="mt-1 break-words text-[10px] text-slate-600">{String(release.snapshot.title||release.snapshot.original_name||"Content snapshot")}</p><p className="mt-1 line-clamp-2 text-[10px] text-slate-500">{String(release.snapshot.description||release.snapshot.caption||"")}</p></div>}
                  <div className="mt-3 flex flex-wrap gap-2">{(release.status==="draft"||release.status==="rejected")&&<button disabled={!!releaseBusy} onClick={()=>runReleaseAction(release.id,"submit_for_review")} className="rounded-lg bg-slate-950 px-3 py-2 text-[10px] font-bold text-white disabled:opacity-40">Submit for review</button>}{release.status==="preview"&&<><button disabled className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] font-bold text-amber-800">Owner approval locked until #33</button></>}{release.status==="approved"&&<button disabled className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] font-bold text-amber-800">Publish locked until verified Owner access</button>}</div>
                  {Array.isArray(release.hub_content_release_events)&&release.hub_content_release_events.length>0&&<details className="mt-3"><summary className="cursor-pointer text-[10px] font-semibold text-slate-600">View audit timeline ({release.hub_content_release_events.length})</summary><ol className="mt-2 space-y-2 border-l border-slate-200 pl-3">{release.hub_content_release_events.map(event=><li key={event.id} className="text-[10px] text-slate-500"><span className="font-semibold text-slate-700">{event.action.replaceAll("_"," ")}</span> · {new Date(event.created_at).toLocaleString()}{event.comment&&<p className="mt-0.5">{event.comment}</p>}</li>)}</ol></details>}
                </article>)}</div>}
              </div>
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-[10px] leading-5 text-amber-900"><strong>Security gate:</strong> Managers may create drafts and request review. Approval, rejection, publish and archive are Owner-only database operations. Final Owner identity verification (#33) remains intentionally paused, so those actions stay locked in this preview. Website/navigation content is not yet in this release queue because it still lacks a persisted source table; it will not be falsely presented as publishable.</div>
            </div>}

            {section === "system" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold text-cyan-700">PLATFORM OPERATIONS</p><h2 className="mt-2 text-xl font-semibold">System health & integrations</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">API connectivity is checked when the Owner Console loads. Detailed uptime, error-rate, database performance and provider health telemetry are still pending.</p></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-[9px] font-bold text-amber-800">DEMO MONITORING</span></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Platform status" value="Not monitored" hint="Live health endpoint not connected" /><Metric label="Backend services" value="Protected" hint="No backend changes made" /><Metric label="Integrations" value={String(platformAccounts.length)} hint="Provider setup options listed" /><Metric label="Open readiness items" value="06" hint="Developer verification required" /></div>
              <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-xs font-semibold">Service dependency map</h3><p className="mt-1 text-[10px] text-slate-500">Runtime API check is active; detailed service-level telemetry is not yet implemented.</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">STATIC STATUS</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[{name:"Public website",detail:"Mission Agni frontend",state:"Preview only"},{name:"Owner Console",detail:"Admin frontend modules",state:"Preview only"},{name:"Authentication",detail:"Owner and user identity",state:"Not verified"},{name:"Database",detail:"Persistent content and user data",state:"Protected / unchanged"},{name:"Ad platform OAuth",detail:"Meta, Google, LinkedIn, TikTok",state:"Not connected"},{name:"Notifications",detail:"Email, SMS and in-app delivery",state:"Not connected"}].map((item)=><div key={item.name} className="rounded-xl border border-slate-100 bg-slate-50 p-3"><div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold">{item.name}</p><span className="rounded-full bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-800">{item.state}</span></div><p className="mt-2 text-[10px] text-slate-500">{item.detail}</p></div>)}</div></div>
              <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Integration readiness</h3><div className="mt-3 space-y-3">{platformAccounts.map((item)=><div key={item.id} className="flex flex-col gap-2 border-b border-slate-100 pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-semibold">{item.name}</p><p className="mt-1 text-[10px] text-slate-500">{item.detail} · Scope: {item.scope}</p></div><span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">{item.status}</span></div>)}</div><button onClick={() => setSection("integrations")} className="mt-4 rounded-xl border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">Open private integrations →</button></div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><h3 className="text-xs font-semibold text-amber-950">Developer health-check checklist</h3><div className="mt-3 grid gap-2 sm:grid-cols-2">{["Add authenticated, read-only health endpoint","Monitor application and API error rates","Track database availability without exposing credentials","Add integration token expiry and reconnect alerts","Configure uptime checks and incident notifications","Document backup, restore and rollback procedures"].map((item)=><p key={item} className="rounded-lg bg-white/70 p-3 text-[10px] leading-5 text-slate-700">□ {item}</p>)}</div></div>
              <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs leading-5 text-rose-900"><strong>Important:</strong> These are static readiness indicators, not real-time health results. No ping, database query, API test, credential inspection or backend modification is performed by this panel. Live monitoring must use secured read-only endpoints and role-protected telemetry.</div>
            </div>}

            {section === "support" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div><p className="text-xs font-semibold text-cyan-700">OWNER ASSISTANCE</p><h2 className="mt-2 text-xl font-semibold">Help & feedback center</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">Find guidance for the Owner Console and prepare a support request or product feedback.</p></div>
                <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[9px] font-bold text-amber-800">LOCAL PREVIEW</span>
              </div>
              <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {[{title:"Owner access & security",detail:"Access gateway, verified identity, OTP and account protection.",target:"security"},{title:"Website publishing",detail:"Drafts, previews, approvals and release boundaries.",target:"workflow"},{title:"Services & content",detail:"Availability, catalogue, categories and public-facing messages.",target:"catalogue"}].map((item)=><button key={item.title} onClick={()=>setSection(item.target as Section)} className="rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-cyan-300 hover:shadow-sm"><p className="text-sm font-semibold">{item.title} <span aria-hidden="true">↗</span></p><p className="mt-2 text-xs leading-5 text-slate-500">{item.detail}</p></button>)}
              </div>
              <div className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
                <form className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5" onSubmit={(event)=>{event.preventDefault();setNotice("Support request prepared in this local preview only. No ticket was sent or stored. A secure support API is still required.");}}>
                  <h3 className="text-sm font-semibold">Prepare a support request</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Do not include passwords, Secret Keys, OTPs or private provider tokens.</p>
                  <label htmlFor="support-subject" className="mt-4 block text-xs font-semibold text-slate-700">Subject</label>
                  <input id="support-subject" required maxLength={120} value={supportSubject} onChange={(event)=>setSupportSubject(event.target.value)} placeholder="What do you need help with?" className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-cyan-500" />
                  <label htmlFor="support-priority" className="mt-4 block text-xs font-semibold text-slate-700">Priority</label>
                  <select id="support-priority" value={supportPriority} onChange={(event)=>setSupportPriority(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option>Normal</option><option>High</option><option>Low</option></select>
                  <label htmlFor="support-message" className="mt-4 block text-xs font-semibold text-slate-700">Details</label>
                  <textarea id="support-message" required minLength={10} maxLength={2000} rows={5} value={supportMessage} onChange={(event)=>setSupportMessage(event.target.value)} placeholder="Describe the issue or share your feedback…" className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-cyan-500" />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="text-[10px] text-slate-400">{supportMessage.length}/2000 characters</span><button type="submit" className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800">Prepare request</button></div>
                </form>
                <div className="space-y-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-semibold">Quick answers</h3><div className="mt-3 space-y-3">{[{q:"Are changes live immediately?",a:"No. Owner Console changes are local previews until secure persistence and publishing are connected."},{q:"Can team members see private ad accounts?",a:"The intended design keeps provider account connections inside the protected Owner workspace."},{q:"Is owner OTP verification active?",a:"No. Mobile OTP is deferred. Current Owner access uses confirmed email plus a server-side allowlist and trusted Owner role."}].map((item)=><div key={item.q} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0"><p className="text-xs font-semibold text-slate-800">{item.q}</p><p className="mt-1 text-xs leading-5 text-slate-500">{item.a}</p></div>)}</div></div>
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950"><strong>Preview limitation:</strong> Requests are not sent to email, SMS or a ticketing system. Support storage, attachments, status tracking and notifications need a protected backend integration.</div>
                </div>
              </div>
            </div>}

            {section === "security" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold text-cyan-700">OWNER PROTECTION</p><h2 className="mt-2 text-xl font-semibold">Security center</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">A security readiness workspace for the Owner Console. This page reports planned controls; it does not authenticate users or change server security.</p></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-[9px] font-bold text-amber-800">IMPLEMENTATION PENDING</span></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Security controls" value="08" hint="Required before activation" /><Metric label="Verified controls" value="00" hint="No live verification connected" /><Metric label="Owner factors" value="1" hint="Email verification at this stage" /><Metric label="Frontend exposure" value="Restricted" hint="No secrets displayed here" /></div>
              <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Owner access sequence</h3><div className="mt-4 grid gap-3 sm:grid-cols-4">{[{n:"01",t:"Email sign-in",d:"Use the pre-selected account through the normal Mission Agni sign-in page."},{n:"02",t:"Email confirmation",d:"Supabase must confirm the account email before access is considered."},{n:"03",t:"Owner allowlist",d:"The server matches the verified email against the configured Owner account."},{n:"04",t:"Trusted role",d:"Only a server-provisioned Owner role can open protected admin actions."}].map((x)=><div key={x.n} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-bold text-cyan-700">{x.n}</p><p className="mt-2 text-xs font-semibold">{x.t}</p><p className="mt-1 text-[10px] leading-5 text-slate-500">{x.d}</p></div>)}</div></div>
              <div className="mb-5"><h3 className="mb-3 text-xs font-semibold">Security implementation checklist</h3><div className="grid gap-3 sm:grid-cols-2">{[{title:"Secret key validation",desc:"Keep the key server-side; submit in request body only. Never hardcode, log, or expose it in search URLs.",status:"Not implemented"},{title:"Owner allowlist & bootstrap",desc:"Provision the first Owner through a trusted developer setup. Do not allow public self-claim registration.",status:"Not implemented"},{title:"Two-factor verification",desc:"Require both mobile OTP and email OTP; short expiry, one-time use and attempt limits.",status:"Not implemented"},{title:"Secure owner session",desc:"Use Secure, HttpOnly, SameSite cookies, short expiry, session rotation and reliable logout.",status:"Not implemented"},{title:"Abuse protection",desc:"Rate-limit key and OTP attempts, add temporary lockout and safe recovery procedures.",status:"Not implemented"},{title:"Key rotation & recovery",desc:"Support controlled key replacement, revoke old key, and record security events without secrets.",status:"Not implemented"},{title:"Role and permission enforcement",desc:"Enforce Owner, Manager, Employee, Partner and User permissions on every protected server action.",status:"Not implemented"},{title:"Audit and monitoring",desc:"Record sign-in, denied access, role changes and security events in protected server-side logs.",status:"Not implemented"}].map((item)=><div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold">{item.title}</p><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-800">{item.status}</span></div><p className="mt-2 text-[10px] leading-5 text-slate-500">{item.desc}</p></div>)}</div></div>
              <div className="mb-5 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Session & device policy</h3><ul className="mt-3 space-y-2 text-[10px] leading-5 text-slate-500"><li>• Show active sessions only after a trusted backend endpoint exists.</li><li>• Provide revoke-this-session and revoke-all-sessions actions.</li><li>• Never store owner credentials or OTP values in browser storage.</li><li>• Require re-verification for sensitive Owner actions.</li></ul></div><div className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-xs font-semibold">Security incident response</h3><ul className="mt-3 space-y-2 text-[10px] leading-5 text-slate-500"><li>• Temporarily lock access after repeated failed attempts.</li><li>• Revoke compromised sessions and rotate affected credentials.</li><li>• Preserve a protected audit trail for investigation.</li><li>• Restore access only through verified recovery.</li></ul></div></div>
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs leading-6 text-rose-900"><strong>Important security boundary:</strong> The current access stage uses normal email/password sign-in, confirmed email, a server-configured Owner email allowlist and the trusted app_metadata Owner role. Mobile OTP and Secret Key verification are deferred. Preview deployments can display the UI, but protected APIs still enforce server-side roles. Final Owner access must be tested after the Owner role is securely provisioned.</div>
            </div>}
          </div>
        </section>
      </div>
      <style jsx global>{`
        #owner-console-main :is(button, a, input, select, textarea):focus-visible {
          outline: 3px solid #0891b2;
          outline-offset: 3px;
        }
        #owner-console-main button { touch-action: manipulation; }
        @media (prefers-reduced-motion: reduce) {
          #owner-console-main *, #owner-console-main *::before, #owner-console-main *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
