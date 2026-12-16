import { describe, expect, it } from "vitest";
import { resolveBackendTarget } from "./backend-proxy";

describe("resolveBackendTarget", () => {
  it("maps only the requested API path to the configured backend origin", () => {
    const target = resolveBackendTarget("https://api.example.com", ["auth", "login"], "?source=web");
    expect(target.toString()).toBe("https://api.example.com/v1/auth/login?source=web");
  });

  it("allows localhost HTTP for local development", () => {
    const target = resolveBackendTarget("http://127.0.0.1:8080", ["health", "ready"]);
    expect(target.toString()).toBe("http://127.0.0.1:8080/v1/health/ready");
  });

  it.each([[".."], ["."], ["auth/login"], [""], ["bad\\npath"]])("rejects unsafe path segments %j", (path) => {
    expect(() => resolveBackendTarget("https://api.example.com", path)).toThrow();
  });

  it.each([
    "https://user:password@api.example.com",
    "https://api.example.com/private",
    "https://api.example.com?token=secret",
    "http://api.example.com",
  ])("rejects unsafe backend origins: %s", (origin) => {
    expect(() => resolveBackendTarget(origin, ["auth", "login"])).toThrow();
  });
});
