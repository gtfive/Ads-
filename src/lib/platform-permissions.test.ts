import { describe, expect, it } from "vitest";
import { hasPlatformRole } from "./platform-permissions";

describe("hasPlatformRole", () => {
  it("allows an Owner for owner-only actions", () => {
    expect(hasPlatformRole({ app_metadata: { role: "owner" } }, ["owner"])).toBe(true);
  });

  it("allows a Manager for management actions", () => {
    expect(hasPlatformRole({ app_metadata: { role: "manager" } }, ["owner", "manager"])).toBe(true);
  });

  it("does not allow a Manager to perform Owner-only actions", () => {
    expect(hasPlatformRole({ app_metadata: { role: "manager" } }, ["owner"])).toBe(false);
  });

  it("denies ordinary users and missing role claims", () => {
    expect(hasPlatformRole({ app_metadata: { role: "user" } }, ["owner", "manager"])).toBe(false);
    expect(hasPlatformRole({ app_metadata: {} }, ["owner", "manager"])).toBe(false);
    expect(hasPlatformRole(null, ["owner", "manager"])).toBe(false);
  });

  it("never trusts user-editable metadata or arbitrary role fields", () => {
    expect(hasPlatformRole({ user_metadata: { role: "owner" } }, ["owner"])).toBe(false);
    expect(hasPlatformRole({ role: "owner" }, ["owner"])).toBe(false);
  });

  it("fails closed for malformed and unknown role claims", () => {
    expect(hasPlatformRole({ app_metadata: "owner" }, ["owner"])).toBe(false);
    expect(hasPlatformRole({ app_metadata: { role: "superadmin" } }, ["owner"])).toBe(false);
  });

  it("normalises role claim casing", () => {
    expect(hasPlatformRole({ app_metadata: { role: "OWNER" } }, ["owner"])).toBe(true);
  });
});
