import crypto from "node:crypto";
import { promisify } from "node:util";
import { env } from "./config.js";

const IV_LENGTH = 12;
const ALGO = "aes-256-gcm";
const SCRYPT_KEY_LENGTH = 64;
const scryptAsync = promisify(crypto.scrypt);

function getKey(): Buffer {
  return crypto.createHash("sha256").update(env.APP_ENCRYPTION_KEY).digest();
}

export function encryptText(plain: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGO, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}.${tag.toString("hex")}.${encrypted.toString("hex")}`;
}

export function decryptText(payload: string): string {
  const [ivHex, tagHex, encryptedHex] = payload.split(".");
  if (!ivHex || !tagHex || !encryptedHex) {
    throw new Error("Invalid encrypted payload");
  }
  const decipher = crypto.createDecipheriv(ALGO, getKey(), Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const plain = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final(),
  ]);
  return plain.toString("utf8");
}

export async function createPasswordVerifier(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const derived = (await scryptAsync(password, salt, SCRYPT_KEY_LENGTH)) as Buffer;
  return `scrypt$${salt.toString("base64")}$${derived.toString("base64")}`;
}

export async function verifyPassword(password: string, verifier: string | null): Promise<boolean> {
  if (!verifier) return false;

  const [algorithm, saltValue, expectedValue] = verifier.split("$");
  if (algorithm !== "scrypt" || !saltValue || !expectedValue) return false;

  try {
    const salt = Buffer.from(saltValue, "base64");
    const expected = Buffer.from(expectedValue, "base64");
    if (expected.length !== SCRYPT_KEY_LENGTH) return false;
    const actual = (await scryptAsync(password, salt, SCRYPT_KEY_LENGTH)) as Buffer;
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
