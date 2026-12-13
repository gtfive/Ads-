export type AdPlatform = "Meta" | "Google" | "TikTok" | "LinkedIn";

export type CampaignStatus = "active" | "paused" | "draft";

export type Organization = {
  id: string;
  name: string;
  role: "owner" | "admin" | "member" | "viewer";
};

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member" | "Viewer";
  status: "Active" | "Invited";
};

export type PlatformAccount = {
  id: string;
  platform: AdPlatform;
  name: string;
  status: "Connected" | "Attention" | "Disconnected";
  lastSync: string;
};

export type ActivityItem = {
  id: string;
  title: string;
  description: string;
  time: string;
  kind: "campaign" | "member" | "platform" | "report";
};
