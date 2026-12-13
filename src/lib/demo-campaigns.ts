export type DemoCampaignStatus = "Active" | "Paused" | "Draft";

export type DemoCampaign = {
  id: string;
  name: string;
  status: DemoCampaignStatus;
  channel: "Search" | "Social" | "Display" | "Video";
  objective: "Conversions" | "Awareness" | "Traffic" | "Engagement";
  budget: number;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  updated: string;
};

export const demoCampaigns: DemoCampaign[] = [
  { id: "summer-sale", name: "Summer Sale", status: "Active", channel: "Search", objective: "Conversions", budget: 12000, spend: 8420, impressions: 248600, clicks: 6210, conversions: 412, updated: "Today, 10:42 AM" },
  { id: "brand-awareness", name: "Brand Awareness", status: "Active", channel: "Social", objective: "Awareness", budget: 8500, spend: 6190, impressions: 416200, clicks: 8940, conversions: 228, updated: "Today, 9:18 AM" },
  { id: "retargeting-q4", name: "Retargeting Q4", status: "Paused", channel: "Display", objective: "Conversions", budget: 6000, spend: 3860, impressions: 187400, clicks: 5370, conversions: 318, updated: "Yesterday" },
  { id: "product-launch", name: "Product Launch", status: "Draft", channel: "Video", objective: "Engagement", budget: 15000, spend: 0, impressions: 0, clicks: 0, conversions: 0, updated: "Dec 10, 2026" },
  { id: "holiday-prospecting", name: "Holiday Prospecting", status: "Active", channel: "Social", objective: "Traffic", budget: 9200, spend: 7350, impressions: 292800, clicks: 10890, conversions: 326, updated: "Today, 8:05 AM" },
  { id: "search-nonbrand", name: "Non-brand Search", status: "Active", channel: "Search", objective: "Conversions", budget: 7800, spend: 6760, impressions: 136500, clicks: 7840, conversions: 391, updated: "Yesterday" },
  { id: "spring-refresh", name: "Spring Refresh", status: "Paused", channel: "Display", objective: "Awareness", budget: 5000, spend: 4420, impressions: 218900, clicks: 3910, conversions: 91, updated: "Dec 8, 2026" },
  { id: "video-testimonials", name: "Video Testimonials", status: "Draft", channel: "Video", objective: "Engagement", budget: 4200, spend: 0, impressions: 0, clicks: 0, conversions: 0, updated: "Dec 7, 2026" },
];

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);

export const formatCompactNumber = (amount: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(amount);
