// Live-loop integration test: app broadcast -> Deno relay -> WS client -> decrypt.
// Prereq: the relay running locally, e.g.
//   cd sockets && SOCKET_BROADCAST_SECRET=itest deno run --allow-net --allow-env main.ts
// Run: SOCKET_BROADCAST_SECRET=itest npx tsx scripts/socket-smoke.ts
import "dotenv/config";
import assert from "node:assert/strict";
import { broadcast } from "../src/lib/realtime";
import { tournamentSocketKey } from "../src/lib/socket-crypto";

const RELAY = process.env.SOCKET_BROADCAST_URL ?? "http://localhost:8000";
process.env.SOCKET_BROADCAST_URL = RELAY;

function connect(room: string): Promise<WebSocket> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${RELAY.replace(/^http/, "ws")}/ws?tournament=${room}`);
    ws.onopen = () => resolve(ws);
    ws.onerror = reject;
  });
}

function nextMessage(ws: WebSocket, ms: number): Promise<string | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    ws.onmessage = (e) => {
      clearTimeout(timer);
      resolve(e.data as string);
    };
  });
}

async function decrypt(keyB64: string, raw: string) {
  const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const { iv, ct } = JSON.parse(raw);
  const key = await crypto.subtle.importKey("raw", b64(keyB64), "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(iv) }, key, b64(ct));
  return JSON.parse(new TextDecoder().decode(plain));
}

async function main() {
  // health
  const health = await fetch(`${RELAY}/health`).then((r) => r.json());
  assert.ok(health.ok, "relay healthy");

  const subscriber = await connect("smoke-br");
  const otherRoom = await connect("some-other-cup");
  const eavesdropperKey = tournamentSocketKey("some-other-cup");

  // app-side broadcast (same code path the server actions use)
  const waitA = nextMessage(subscriber, 3000);
  const waitB = nextMessage(otherRoom, 1500);
  broadcast("smoke-br", { type: "itest", matchId: "m-42" });

  const rawA = await waitA;
  assert.ok(rawA, "subscriber received the event");

  // wire format is ciphertext, not the event
  assert.ok(!rawA.includes("itest") && !rawA.includes("m-42"), "payload is opaque on the wire");

  // right key decrypts, event intact
  const event = await decrypt(tournamentSocketKey("smoke-br"), rawA);
  assert.equal(event.type, "itest");
  assert.equal(event.matchId, "m-42");

  // wrong tournament's key cannot read it
  await assert.rejects(decrypt(eavesdropperKey, rawA), "cross-tournament key rejected");

  // room isolation: other room heard nothing
  assert.equal(await waitB, null, "other room got no event");

  // unauthorized broadcast rejected
  const bad = await fetch(`${RELAY}/broadcast`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer wrong" },
    body: JSON.stringify({ tournament: "smoke-br", event: { iv: "x", ct: "y" } }),
  });
  assert.equal(bad.status, 401, "bad secret rejected");

  subscriber.close();
  otherRoom.close();
  console.log("✓ socket loop: broadcast -> relay -> subscribe -> decrypt (isolation + tamper + auth checks passed)");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
