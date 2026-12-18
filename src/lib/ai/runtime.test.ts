import { describe, expect, it } from "vitest";
import { createMockInferenceAdapter } from "./inference";
import { executeRegisteredPrompt } from "./runtime";

const baseRequest = {
  requestId: "request_123",
  promptId: "ads.campaign-analysis",
  promptVersion: 1,
  input: "Campaign spent INR 500 and generated 20 leads.",
  modelId: "agni-primary-placeholder",
  mode: "primary" as const,
};

describe("Mission Agni prompt execution runtime", () => {
  it("executes through the explicitly injected mock adapter and records prompt version", async () => {
    const result = await executeRegisteredPrompt(createMockInferenceAdapter(), baseRequest);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.promptId).toBe("ads.campaign-analysis");
      expect(result.promptVersion).toBe(1);
      expect(result.inference.isMock).toBe(true);
      expect(result.inference.output).toContain("[MOCK ONLY]");
    }
  });

  it("blocks unknown prompt versions and invalid inputs before adapter execution", async () => {
    const adapter = createMockInferenceAdapter();
    const unknown = await executeRegisteredPrompt(adapter, { ...baseRequest, promptVersion: 88 });
    const empty = await executeRegisteredPrompt(adapter, { ...baseRequest, input: " " });
    expect(unknown.ok && unknown).toMatchObject({ ok: false, code: "PROMPT_NOT_FOUND" });
    expect(empty.ok && empty).toMatchObject({ ok: false, code: "INPUT_REJECTED" });
  });

  it("blocks requests that exceed the configured budget", async () => {
    const result = await executeRegisteredPrompt(createMockInferenceAdapter(), {
      ...baseRequest,
      budget: {
        snapshot: { monthlyLimitInr: 1000, spentInr: 900, reservedInr: 50 },
        estimatedChargeInr: 100,
      },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("BUDGET_EXCEEDED");
  });

  it("rejects malformed request IDs and timeout values", async () => {
    const adapter = createMockInferenceAdapter();
    const badId = await executeRegisteredPrompt(adapter, { ...baseRequest, requestId: "x" });
    const badTimeout = await executeRegisteredPrompt(adapter, { ...baseRequest, timeoutMs: 60_000 });
    expect(badId.ok).toBe(false);
    expect(badTimeout.ok).toBe(false);
  });

  it("does not accept a mismatched adapter response", async () => {
    const adapter = createMockInferenceAdapter();
    const mismatched = {
      ...adapter,
      async generate() {
        return {
          requestId: "different_request",
          status: "completed" as const,
          modelId: "agni-primary-placeholder",
          output: "bad",
          inputTokens: 1,
          outputTokens: 1,
          estimatedCostUsd: 0,
          provider: "test",
          isMock: true,
        };
      },
    };
    const result = await executeRegisteredPrompt(mismatched, baseRequest);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("INFERENCE_FAILED");
  });
});
