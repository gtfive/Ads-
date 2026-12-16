import test from "node:test";
import assert from "node:assert/strict";
import { createSessionToken, hashPassword, sha256, verifyPassword } from "./security.js";
test("password hashes are salted and verifiable", async () => {
  const one = await hashPassword("a-long-test-password");
  const two = await hashPassword("a-long-test-password");
  assert.notEqual(one,two);
  assert.equal(await verifyPassword("a-long-test-password",one),true);
  assert.equal(await verifyPassword("wrong-password",one),false);
});
test("session tokens are random and hashable", () => {
  const a=createSessionToken(), b=createSessionToken();
  assert.notEqual(a,b);
  assert.equal(sha256(a).length,32);
});
