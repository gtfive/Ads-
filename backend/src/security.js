import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;
const OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export const sha256 = (value) => createHash("sha256").update(value).digest();
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, KEY_LENGTH, OPTIONS);
  return `scrypt$16384$8$1$${salt.toString("base64url")}$${Buffer.from(derived).toString("base64url")}`;
}
export async function verifyPassword(password, encoded) {
  const [scheme, n, r, p, saltText, hashText] = String(encoded).split("$");
  if (scheme !== "scrypt" || n !== "16384" || r !== "8" || p !== "1" || !saltText || !hashText) return false;
  const expected = Buffer.from(hashText, "base64url");
  const actual = Buffer.from(await scrypt(password, Buffer.from(saltText, "base64url"), expected.length, OPTIONS));
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export const createSessionToken = () => randomBytes(32).toString("base64url");
