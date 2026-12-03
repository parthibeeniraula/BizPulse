import "server-only";
import { hash, verify } from "@node-rs/argon2";

const ARGON2_OPTIONS = {
  memoryCost: 65536,   // 64 MiB
  timeCost: 3,
  parallelism: 4,
};

/**
 * Hash a plain-text password using Argon2id.
 * Must only be called on the server.
 */
export async function hashPassword(plain: string): Promise<string> {
  return hash(plain, ARGON2_OPTIONS);
}

/**
 * Verify a plain-text password against an Argon2id hash.
 * Returns false rather than throwing on mismatch.
 */
export async function verifyPassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  try {
    return await verify(hashed, plain, ARGON2_OPTIONS);
  } catch {
    return false;
  }
}
