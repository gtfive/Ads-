import { z } from "zod";

export const campaignStatusSchema = z.enum(["draft", "active", "paused", "completed"]);
export const campaignObjectiveSchema = z.enum(["conversions", "awareness", "traffic", "engagement"]);\nexport const campaignChannelSchema = z.enum(["search", "social", "display", "video"]);

export const createCampaignSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    objective: campaignObjectiveSchema,\n    channel: campaignChannelSchema.default("search"),
    budget: z.coerce.number().nonnegative().finite(),
    currency: z.enum(["USD", "EUR", "GBP", "INR"]).default("USD"),
    startDate: z.string().date(),
    endDate: z.string().date().optional(),
  })
  .refine(
    (campaign) =>
      campaign.endDate === undefined || campaign.endDate >= campaign.startDate,
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    },
  );

export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
