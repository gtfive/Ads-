/**
 * Mission Agni provider-neutral inference contract.
 *
 * This is an application-layer contract and deterministic mock for development.
 * It does not call a model, provider, network endpoint, or billing API.
 */

export type InferenceMode = "primary" | "helper";
export type InferenceStatus = "completed" | "unavailable" | "budget_exceeded";

export interface InferenceRequest {
  requestId: string;
  input: string;
  mode: InferenceMode;
  modelId: string;
  maxOutputTokens: number;
  timeoutMs: number;
  /** Provider adapters receive the system instruction separately from user input. */
  systemInstruction?: string;
  promptId?: string;
  promptVersion?: number;
}

export interface InferenceResult {
  requestId: string;
  status: InferenceStatus;
  modelId: string;
  output: string | null;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  provider: string;
  isMock: boolean;
}

export interface ModelMetadata {
  modelId: string;
  displayName: string;
  provider: string;
  mode: InferenceMode;
  supportsStreaming: boolean;
  contextWindow: number;
}

export interface InferenceHealth {
  available: boolean;
  provider: string;
  checkedAt: string;
  detail?: string;
}

export interface InferenceAdapter {
  readonly provider: string;
  generate(request: InferenceRequest): Promise<InferenceResult>;
  healthCheck(): Promise<InferenceHealth>;
  getModelMetadata(modelId: string): ModelMetadata | null;
}

export interface GpuBudgetSnapshot {
  monthlyLimitInr: number;
  spentInr: number;
  reservedInr: number;
}

export interface BudgetDecision {
  allowed: boolean;
  remainingInr: number;
  reason?: string;
}

/**
 * Conservative preflight guard. Production must use an atomic, persistent
 * reservation in the backend/database; this pure function is for contract tests.
 */
export function checkGpuBudget(
  snapshot: GpuBudgetSnapshot,
  estimatedChargeInr: number,
): BudgetDecision {
  const values = [
    snapshot.monthlyLimitInr,
    snapshot.spentInr,
    snapshot.reservedInr,
    estimatedChargeInr,
  ];
  if (values.some((value) => !Number.isFinite(value) || value < 0)) {
    return {
      allowed: false,
      remainingInr: 0,
      reason: "Budget values must be finite, non-negative numbers.",
    };
  }

  const remainingInr = Math.max(
    0,
    snapshot.monthlyLimitInr - snapshot.spentInr - snapshot.reservedInr,
  );
  if (estimatedChargeInr > remainingInr) {
    return {
      allowed: false,
      remainingInr,
      reason: "This inference request would exceed the configured GPU budget.",
    };
  }

  return { allowed: true, remainingInr: remainingInr - estimatedChargeInr };
}

/** Deterministic mock: safe for UI and integration development without GPU spend. */
export function createMockInferenceAdapter(): InferenceAdapter {
  return {
    provider: "mission-agni-mock",
    async generate(request) {
      return {
        requestId: request.requestId,
        status: "completed",
        modelId: request.modelId,
        output: `[MOCK ONLY] Mission Agni received a ${request.mode} inference request. No live model was called.`,
        inputTokens: Math.ceil(request.input.length / 4),
        outputTokens: 0,
        estimatedCostUsd: 0,
        provider: "mission-agni-mock",
        isMock: true,
      };
    },
    async healthCheck() {
      return {
        available: true,
        provider: "mission-agni-mock",
        checkedAt: new Date().toISOString(),
        detail: "Mock adapter is available; no model server is connected.",
      };
    },
    getModelMetadata(modelId) {
      return {
        modelId,
        displayName: "Mission Agni Mock Model",
        provider: "mission-agni-mock",
        mode: "primary",
        supportsStreaming: false,
        contextWindow: 4096,
      };
    },
  };
}
