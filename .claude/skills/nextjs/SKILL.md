---
name: nextjs
description: Next.js conventions for LeagueCircuit — App Router patterns, data access, server actions, realtime. Use when adding pages, routes, data fetching, or mutations.
---

# Next.js conventions (LeagueCircuit)

## Structure
- App Router, `src/` dir, `@/*` alias.
- Public spectator pages: `src/app/t/[slug]/...` — no auth, server components, fetch with Prisma directly.
- Admin pages: `src/app/admin/...` — behind admin session check.
- Data access: import `prisma` from `@/lib/prisma` (singleton, Prisma 7 + pg adapter, client generated to `src/generated/prisma`).

## Patterns
- Server Components by default; `"use client"` only for interactivity (forms, live scores, brackets with hover state).
- Mutations = Server Actions in `src/app/actions/` (or colocated `actions.ts`), validate input with zod, revalidate paths after writes.
- After any score/match mutation, POST to the socket server: `${SOCKET_URL}/broadcast` with `Authorization: Bearer ${SOCKET_BROADCAST_SECRET}` and `{ tournament: slug, event: {...} }`.
- Live pages subscribe client-side: `new WebSocket(`${NEXT_PUBLIC_SOCKET_URL}/ws?tournament=${slug}`)` and re-fetch or patch state on message.
- Private tournaments: viewer password check sets a cookie (`t_access_<slug>`); layout for `/t/[slug]` verifies it before rendering.
- Slugs are the public identifiers; never expose cuids in URLs.

## Don'ts
- No API routes for things a Server Action can do.
- No client-side Prisma imports (server only).
- Don't store derived stats; compute from match tables in queries.
