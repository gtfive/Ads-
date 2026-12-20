import { describe, expect, it } from "vitest";
import { readJsonObject } from "./request-body";

describe("readJsonObject", () => {
  it("accepts a JSON object within the byte limit", async () => {
    const result = await readJsonObject(new Request("https://example.test", {
      method: "POST",
      body: JSON.stringify({ email: "user@example.com" }),
    }), 1024);

    expect(result).toEqual({ ok: true, value: { email: "user@example.com" } });
  });

  it("rejects a body over the limit even without a content-length header", async () => {
    const result = await readJsonObject(new Request("https://example.test", {
      method: "POST",
      body: JSON.stringify({ value: "x".repeat(128) }),
    }), 32);

    expect(result).toEqual({ ok: false, status: 413 });
  });

  it("rejects malformed JSON", async () => {
    const result = await readJsonObject(new Request("https://example.test", {
      method: "POST",
      body: "{not-json",
    }), 1024);

    expect(result).toEqual({ ok: false, status: 400 });
  });

  it("rejects arrays, primitives and null instead of treating them as objects", async () => {
    for (const body of ["[]", "null", "true", '"text"']) {
      const result = await readJsonObject(new Request("https://example.test", {
        method: "POST",
        body,
      }), 1024);
      expect(result).toEqual({ ok: false, status: 400 });
    }
  });
});
