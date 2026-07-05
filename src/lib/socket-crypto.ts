import { createCipheriv, createHash, randomBytes } from "node:crypto";

// AES-256-GCM per-tournament encryption for socket events.
// - Key = sha256(secret : slug) — every tournament room has its own key.
// - The Deno relay only ever sees {iv, ct}: it can't read or forge events.
// - Browsers get the key from the (access-gated) page and decrypt via WebCrypto.
//   GCM is authenticated, so a tampered payload simply fails to decrypt.

function secret() {
  const s = process.env.SOCKET_ENCRYPTION_KEY ?? process.env.AUTH_SECRET;
  if (!s) throw new Error("Set SOCKET_ENCRYPTION_KEY or AUTH_SECRET");
  return s;
}

export function tournamentSocketKey(slug: string): string {
  // base64 raw key, safe to hand to a viewer who already passed the access gate
  return createHash("sha256").update(`${secret()}:${slug}`).digest("base64");
}

export function encryptEvent(slug: string, event: object): { iv: string; ct: string } {
  const key = createHash("sha256").update(`${secret()}:${slug}`).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(JSON.stringify(event), "utf8"), cipher.final(), cipher.getAuthTag()]);
  // tag appended to ciphertext = WebCrypto's AES-GCM wire format
  return { iv: iv.toString("base64"), ct: ct.toString("base64") };
}
