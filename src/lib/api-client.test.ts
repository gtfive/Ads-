import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiClient, ApiError } from "./api-client";

describe("ApiClient", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("uses same-origin API routes when no external base URL is configured", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const client = new ApiClient("");
    const result = await client.request<{ ok: boolean }>("/api/v1/profile");

    expect(fetchMock).toHaveBeenCalledWith("/api/v1/profile", expect.objectContaining({ credentials: "include" }));
    expect(result).toEqual({ ok: true, data: { ok: true } });
  });

  it("rejects non same-origin paths", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await new ApiClient("").request("/\\/attacker.example/path");
    expect(result.ok).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    if (!result.ok) expect(result.error).toBeInstanceOf(ApiError);
  });

  it("maps authentication and rate-limit responses to typed errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "Try again later." }), { status: 429 })));
    const result = await new ApiClient("").request("/api/v1/auth/login", { method: "POST", body: JSON.stringify({}) });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.status).toBe(429);
      expect(result.error.message).toBe("Try again later.");
    }
  });
});
