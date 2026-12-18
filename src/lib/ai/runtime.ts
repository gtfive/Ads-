import {
  checkGpuBudget,
  type BudgetDecision,
  type GpuBudgetSnapshot,
  type InferenceAdapter,
  type InferenceResult,
} from "./inference";
import {
  getPromptDefinition,
  validatePromptInput,
} from "./prompt-registry";

export interface PromptExecutionRequest {
  requestId: string;
  promptId: string;
  promptVersion?: number;
  input: string;
  modelId: string;
  mode: "primary" | "helper";
  timeoutMs?: number;
  budget?: {
    snapshot: GpuBudgetSnapshot;
    estimatedChargeInr: number;
  };
}

export type PromptExecutionResult =
  | { ok: true; promptId: string; promptVersion: number; inference: InferenceResult; budget: BudgetDecision | null }
  | { ok: false; code: "INVALID_REQUEST" | "PROMPT_NOT_FOUND" | "INPUT_REJECTED" | "BUDGET_EXCEEDED" | "INFERENCE_FAILED"; message: string; budget?: BudgetDecision };

const MAX_TIMEOUT_MS = 30_000;
const DEFAULT_TIMEOUT_MS = 12_000;

/**
 * Executes a registered prompt through an injected adapter.
 * This module never selects a paid provider or performs network access itself.
 */
export async function executeRegisteredPrompt(
  adapter: InferenceAdapter,
  request: PromptExecutionRequest,
): Promise<PromptExecutionResult> {
  if (
    !request ||
    typeof request.requestId !== "string" ||
    !/^[A-Za-z0-9_-]{8,100}$/.test(request.requestId) ||
    typeof request.modelId !== "string" ||
    !/^[A-Za-z0-9._:-]{1,100}$/.test(request.modelId) ||
    !["primary", "helper"].includes(request.mode)
  ) {
    return { ok: false, code: "INVALID_REQUEST", message: "The inference request is invalid." };
  }

  const prompt = getPromptDefinition(request.promptId, request.promptVersion);
  if (!prompt) {
    return { ok: false, code: "PROMPT_NOT_FOUND", message: "The requested prompt version is unavailable." };
  }

  const validated = validatePromptInput(prompt, request.input);
  if (!validated.valid) {
    return { ok: false, code: "INPUT_REJECTED", message: validated.reason };
  }

  let budget: BudgetDecision | null = null;
  if (request.budget) {
    budget = checkGpuBudget(request.budget.snapshot, request.budget.estimatedChargeInr);
    if (!budget.allowed) {
      return {
        ok: false,
        code: "BUDGET_EXCEEDED",
        message: budget.reason ?? "The configured inference budget would be exceeded.",
        budget,
      };
    }
  }

  const timeoutMs = request.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  if (!Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > MAX_TIMEOUT_MS) {
    return { ok: false, code: "INVALID_REQUEST", message: "The inference timeout is outside the allowed range." };
  }

  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeout = setTimeout(() => reject(new Error("Inference timeout")), timeoutMs);
    });
    const inference = await Promise.race([
      adapter.generate({
        requestId: request.requestId,
        input: validated.value,
        mode: request.mode,
        modelId: request.modelId,
        maxOutputTokens: prompt.maxOutputTokens,
        timeoutMs,
        systemInstruction: prompt.systemInstruction,
        promptId: prompt.id,
        promptVersion: prompt.version,
      }),
      timeoutPromise,
    ]);
    if (inference.requestId !== request.requestId || inference.modelId !== request.modelId) {
      return { ok: false, code: "INFERENCE_FAILED", message: "The inference adapter returned an invalid response." };
    }
    return {
      ok: true,
      promptId: prompt.id,
      promptVersion: prompt.version,
      inference,
      budget,
    };
  } catch {
    return { ok: false, code: "INFERENCE_FAILED", message: "The inference request failed or timed out." };
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
