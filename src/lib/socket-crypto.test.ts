import { test } from "node:test";
import assert from "node:assert/strict";

import { encryptEvent, tournamentSocketKey } from "./socket-crypto";

// secret is read lazily at call time, so setting it here is fine
process.env.AUTH_SECRET = "test-secret";

// decrypt exactly the way the browser does (WebCrypto AES-GCM)
async function browserDecrypt(keyB64: string, payload: { iv: string; ct: string }) {
  const key = await crypto.subtle.importKey("raw", Buffer.from(keyB64, "base64"), "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: Buffer.from(payload.iv, "base64") },
    key,
    Buffer.from(payload.ct, "base64"),
  );
  return JSON.parse(new TextDecoder().decode(plain));
}

test("node encrypt -> webcrypto decrypt round trip", async () => {
  const event = { type: "score_update", matchId: "m1" };
  const payload = encryptEvent("my-cup", event);
  assert.deepEqual(await browserDecrypt(tournamentSocketKey("my-cup"), payload), event);
});

test("tampered ciphertext fails to decrypt", async () => {
  const payload = encryptEvent("my-cup", { type: "x" });
  const bytes = Buffer.from(payload.ct, "base64");
  bytes[0] ^= 0xff;
  await assert.rejects(browserDecrypt(tournamentSocketKey("my-cup"), { ...payload, ct: bytes.toString("base64") }));
});

test("another tournament's key cannot decrypt", async () => {
  const payload = encryptEvent("my-cup", { type: "x" });
  await assert.rejects(browserDecrypt(tournamentSocketKey("other-cup"), payload));
});
