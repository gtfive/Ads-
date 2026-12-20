export type PlatformRole = "owner" | "manager" | "member" | "user";

export function hasPlatformRole(
  user: Record<string, unknown> | null,
  allowedRoles: readonly PlatformRole[],
): boolean {
  if (!user || typeof user !== "object") return false;
  const metadata = user.app_metadata && typeof user.app_metadata === "object"
    ? user.app_metadata as Record<string, unknown>
    : {};
  const role = String(metadata.role || "").toLowerCase();
  return allowedRoles.includes(role as PlatformRole);
}
