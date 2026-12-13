import type {
  ActivityItem,
  PlatformAccount,
  TeamMember,
} from "@/types/frontend";

export const isDemoDataEnabled =
  process.env.NODE_ENV !== "production" &&
  process.env.NEXT_PUBLIC_ENABLE_DEMO_DATA !== "false";

export const demoAccounts: PlatformAccount[] = isDemoDataEnabled
  ? [
      { id: "meta-1", platform: "Meta", name: "Acme North America", status: "Connected", lastSync: "4 minutes ago" },
      { id: "google-1", platform: "Google", name: "Acme Search", status: "Connected", lastSync: "12 minutes ago" },
      { id: "tiktok-1", platform: "TikTok", name: "Acme Social", status: "Attention", lastSync: "Yesterday" },
      { id: "linkedin-1", platform: "LinkedIn", name: "Acme Business", status: "Disconnected", lastSync: "Not connected" },
    ]
  : [];

export const demoTeamMembers: TeamMember[] = isDemoDataEnabled
  ? [
      { id: "1", name: "Alex Morgan", email: "alex@acme.com", role: "Owner", status: "Active" },
      { id: "2", name: "Priya Shah", email: "priya@acme.com", role: "Admin", status: "Active" },
      { id: "3", name: "Mateo Ruiz", email: "mateo@acme.com", role: "Member", status: "Active" },
      { id: "4", name: "Sam Lee", email: "sam@acme.com", role: "Viewer", status: "Invited" },
    ]
  : [];

export const demoActivities: ActivityItem[] = isDemoDataEnabled
  ? [
      { id: "1", title: "Campaign paused", description: "Holiday Prospecting was paused by Alex Morgan.", time: "12 minutes ago", kind: "campaign" },
      { id: "2", title: "Member invited", description: "Sam Lee was invited as a Viewer.", time: "1 hour ago", kind: "member" },
      { id: "3", title: "Meta account reconnected", description: "Acme North America synced successfully.", time: "3 hours ago", kind: "platform" },
      { id: "4", title: "Report exported", description: "November performance report was exported.", time: "Yesterday", kind: "report" },
    ]
  : [];
