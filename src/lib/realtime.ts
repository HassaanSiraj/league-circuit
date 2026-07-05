import { encryptEvent } from "@/lib/socket-crypto";

// fire-and-forget encrypted push to the Deno socket relay; no-op when not configured.
// The relay and anyone sniffing the room only see {iv, ct} — viewers who loaded the
// (access-gated) page hold the per-tournament key and decrypt in the browser.
export function broadcast(tournamentSlug: string, event: Record<string, unknown>) {
  const url = process.env.SOCKET_BROADCAST_URL ?? process.env.NEXT_PUBLIC_SOCKET_URL?.replace(/^ws/, "http");
  const secret = process.env.SOCKET_BROADCAST_SECRET;
  if (!url || !secret) return;
  let payload;
  try {
    payload = encryptEvent(tournamentSlug, { ...event, at: Date.now() });
  } catch {
    return; // no encryption key configured — don't broadcast plaintext
  }
  fetch(`${url}/broadcast`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
    body: JSON.stringify({ tournament: tournamentSlug, event: payload }),
  }).catch(() => {}); // realtime is best-effort; the page still renders fresh data
}
