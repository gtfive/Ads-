import { describe, expect, it } from "vitest";
import { createCampaignSchema } from "./campaign";

describe("createCampaignSchema", () => {
  it("accepts a valid campaign", () => {
    const result = createCampaignSchema.safeParse({
      name: "Summer Sale",
      objective: "conversions",
      budget: 12000,
      currency: "USD",
      startDate: "2026-06-01",
      endDate: "2026-06-30",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an end date before the start date", () => {
    const result = createCampaignSchema.safeParse({
      name: "Summer Sale",
      objective: "conversions",
      budget: 12000,
      startDate: "2026-06-30",
      endDate: "2026-06-01",
    });

    expect(result.success).toBe(false);
  });

  it("rejects negative budgets", () => {
    const result = createCampaignSchema.safeParse({
      name: "Summer Sale",
      objective: "conversions",
      budget: -1,
      startDate: "2026-06-01",
    });

    expect(result.success).toBe(false);
  });
});
