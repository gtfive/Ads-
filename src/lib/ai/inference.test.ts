import { describe, expect, it } from "vitest";
import {
  checkGpuBudget,
  createMockInferenceAdapter,
} from "./inference";

describe("Mission Agni inference contract", () => {
  it("returns an explicitly marked mock result without a live model", async () => {
    const adapter = createMockInferenceAdapter();
    const result = await adapter.generate({
      requestId: "test-request",
      input: "Hello Agni",
      mode: "primary",
      modelId: "agni-primary-placeholder",
      maxOutputTokens: 128,
      timeoutMs: 5000,
    });

    expect(result.isMock).toBe(true);
    expect(result.provider).toBe("mission-agni-mock");
    expect(result.output).toContain("[MOCK ONLY]");
    expect(result.estimatedCostUsd).toBe(0);
  });

  it("allows a request within the remaining GPU budget", () => {
    expect(
      checkGpuBudget(
        { monthlyLimitInr: 1000, spentInr: 200, reservedInr: 100 },
        300,
      ),
    ).toEqual({ allowed: true, remainingInr: 400 });
  });

  it("blocks a request that exceeds the remaining GPU budget", () => {
    const decision = checkGpuBudget(
      { monthlyLimitInr: 1000, spentInr: 700, reservedInr: 200 },
      150,
    );

    expect(decision.allowed).toBe(false);
    expect(decision.remainingInr).toBe(100);
    expect(decision.reason).toContain("exceed");
  });

  it("rejects invalid budget values", () => {
    expect(
      checkGpuBudget(
        { monthlyLimitInr: 1000, spentInr: -1, reservedInr: 0 },
        1,
      ).allowed,
    ).toBe(false);
  });
});
