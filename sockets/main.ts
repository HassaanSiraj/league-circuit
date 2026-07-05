// LeagueCircuit realtime relay - deploy to Deno Deploy (app platform).
//
// Model: spectators open a WebSocket and join a tournament room
//   (ws://host/ws?tournament=<slug>). The Next.js server pushes updates
//   (score change, match live, etc.) via POST /broadcast with a shared
//   secret; we fan them out to everyone in that room. Sockets are
//   read-only for clients - all writes go through the Next.js API.
//
// Payloads are AES-256-GCM encrypted by the app ({iv, ct}) with a
// per-tournament key this relay never sees - it just moves ciphertext.
// Clients decrypt in the browser; tampered events fail GCM auth.
//
// Cross-instance fan-out: Deno Deploy runs multiple auto-scaled instances,
// and a /broadcast POST lands on only one of them while spectators may be
// connected to others. Deno KV is shared across instances, so every
// broadcast is also written to KV and every instance kv.watch()es it.
// BroadcastChannel is kept as a second path for runtimes that support it.
// ponytail: kv.watch coalesces rapid writes (latest value wins) - a client
// may miss one refresh signal but catches up on the next event.

type Room = Set<WebSocket>;
const rooms = new Map<string, Room>();

interface EventMsg {
  id: string;
  tournament: string;
  event: unknown;
}

function join(slug: string, ws: WebSocket) {
  let room = rooms.get(slug);
  if (!room) rooms.set(slug, room = new Set());
  room.add(ws);
  ws.addEventListener("close", () => {
    room.delete(ws);
    if (room.size === 0) rooms.delete(slug);
  });
}

// deliver to sockets connected to THIS instance
function deliver(slug: string, payload: unknown) {
  const msg = JSON.stringify(payload);
  for (const ws of rooms.get(slug) ?? []) {
    if (ws.readyState === WebSocket.OPEN) ws.send(msg);
  }
}

// ids we published ourselves (already delivered locally) - skip on echo
const published = new Set<string>();

const channel = typeof BroadcastChannel !== "undefined"
  ? new BroadcastChannel("lc-events")
  : null;
if (channel) {
  channel.onmessage = (e: MessageEvent<EventMsg>) => {
    if (published.has(e.data.id)) return;
    deliver(e.data.tournament, e.data.event);
  };
}

const EVENTS_KEY = ["lc", "events"];
const kv = typeof Deno.openKv === "function"
  ? await Deno.openKv().catch(() => null)
  : null;
if (kv) {
  (async () => {
    for await (const [entry] of kv.watch([EVENTS_KEY])) {
      const msg = entry.value as EventMsg | null;
      if (!msg || published.has(msg.id)) continue;
      deliver(msg.tournament, msg.event);
    }
  })();
}

async function broadcast(slug: string, payload: unknown) {
  const id = crypto.randomUUID();
  published.add(id);
  if (published.size > 1000) published.clear(); // bounded memory; ids are short-lived
  deliver(slug, payload);
  channel?.postMessage(
    { id, tournament: slug, event: payload } satisfies EventMsg,
  );
  await kv?.set(
    EVENTS_KEY,
    { id, tournament: slug, event: payload } satisfies EventMsg,
  )
    .catch(() => { }); // fan-out is best-effort; local delivery already happened
}

Deno.serve(
  // Deno Deploy provides PORT for non-default bindings; 8000 matches local dev
  { port: Number(Deno.env.get("PORT") ?? 8000) },
  async (req) => {
    const url = new URL(req.url);

    if (url.pathname === "/ws") {
      const slug = url.searchParams.get("tournament");
      if (!slug) return new Response("missing ?tournament=", { status: 400 });
      const { socket, response } = Deno.upgradeWebSocket(req);
      socket.addEventListener("open", () => join(slug, socket));
      return response;
    }

    if (url.pathname === "/broadcast" && req.method === "POST") {
      const secret = Deno.env.get("SOCKET_BROADCAST_SECRET");
      if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
        return new Response("unauthorized", { status: 401 });
      }
      const body: { tournament: string; event: unknown } = await req.json();
      await broadcast(body.tournament, body.event);
      return Response.json({
        ok: true,
        listeners: rooms.get(body.tournament)?.size ?? 0,
      });
    }

    if (url.pathname === "/health") {
      return Response.json({
        ok: true,
        rooms: rooms.size,
        kv: !!kv,
        channel: !!channel,
      });
    }

    return new Response("not found", { status: 404 });
  },
);
