export type ApiErrorCode = 400 | 401 | 403 | 404 | 409 | 500;

export class ApiError extends Error {
  readonly status: ApiErrorCode;

  constructor(status: ApiErrorCode, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

export class ApiClient {
  private readonly baseUrl: string;

  constructor(baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "") {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  async request<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
    if (!this.baseUrl) {
      return {
        ok: false,
        error: new ApiError(404, "The backend API contract is not configured."),
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...init?.headers,
        },
      });

      if (!response.ok) {
        const message =
          (await response.json().catch(() => null))?.message ??
          `Request failed with status ${response.status}.`;
        const status = [400, 401, 403, 404, 409, 500].includes(response.status)
          ? (response.status as ApiErrorCode)
          : 500;
        return { ok: false, error: new ApiError(status, message) };
      }

      if (response.status === 204) {
        return { ok: true, data: undefined as T };
      }

      return { ok: true, data: (await response.json()) as T };
    } catch {
      return {
        ok: false,
        error: new ApiError(500, "Unable to reach the ADS API."),
      };
    }
  }
}

export const apiClient = new ApiClient();
