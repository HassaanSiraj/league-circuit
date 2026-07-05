<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes - APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# LeagueCircuit

Esports tournament management app (PUBG, CS, Dota, CoD, ...). Tournaments are share-only (random UUID slugs, no directory), organizer-owned writes, spectators need no account.

## Stack
- Next.js 16 (App Router, src dir, `@/*` alias), Tailwind v4, shadcn/ui (base-nova, dark default)
- Prisma 7 + Supabase Postgres. Schema: `prisma/schema.prisma`. Client generated to `src/generated/prisma`; use the `prisma` singleton from `@/lib/prisma`. Connection URLs live in `prisma.config.ts` (env: DATABASE_URL pooled, DIRECT_URL for migrate).
- Realtime: Deno WebSocket relay in `sockets/` (Deno Deploy). Spectators join rooms by tournament slug; every mutation funnels through `revalidateTournament()` which broadcasts via POST /broadcast (bearer SOCKET_BROADCAST_SECRET). Events are AES-256-GCM encrypted per tournament (`src/lib/socket-crypto.ts`) - the relay only sees ciphertext; the access-gated page hands the key to `LiveRefresh`, which decrypts in the browser and refreshes.
- Images: Cloudinary. Auth: admin-only login (spectators anonymous).

## Commands
- `npm run dev` / `npm run build`
- `npx prisma migrate dev` / `npx prisma generate`
- Socket relay: `npm run socket`

Project skills: `.claude/skills/nextjs` and `.claude/skills/ui` - read them before touching routes or UI.
- Tests: `npx tsx --test src/lib/formats.test.ts` (bracket math) and `npx tsx scripts/smoke.ts` (full engine against the DB in .env - creates data).
