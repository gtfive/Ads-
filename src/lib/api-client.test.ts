import { describe, expect, it } from "vitest";
import { ApiClient, ApiError } from "./api-client";

describe("ApiClient", () => {
  it("does not attempt a network request without an API base URL", async () => {
    const client = new ApiClient("");
    const result = await client.request("/campaigns");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(ApiError);
      expect(result.error.status).toBe(404);
    }
  });
});
