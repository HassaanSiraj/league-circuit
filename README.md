# LeagueCircuit

Open-source esports tournament management - PUBG, CS2, Valorant, Dota 2, CoD, fighting games, and anything else with a scoreboard.

Organizers create tournaments, register teams, generate matches, and enter scores. Spectators just get the shared link - no account needed - and watch brackets, standings, scorecards, and charts update live.

## Features

- **Formats**: single & double elimination (with byes/walkovers), round robin, swiss, groups + knockout, and battle-royale points races (PUBG-style placement + kill points)
- **Live everything**: score changes, match completions, and bracket advancement push to spectators in realtime over WebSockets
- **Encrypted events**: socket payloads are AES-256-GCM encrypted per tournament - the relay only ever sees ciphertext, and tampered events fail authentication
- **Share-only links**: every tournament lives at an unguessable URL - no directory, no search; share the link and anyone can watch
- **Scorecards & stats**: per-player K/D/A/damage per match, top-fragger charts, points-progression graphs
- **Teams & players**: rosters with roles (captain/sub/coach), per-game profiles, Cloudinary avatars/logos/banners
- **Organizer accounts**: email/password or Google sign-in, password reset by email, per-organizer tournaments; spectators stay anonymous

## Stack

| Layer    | Tech                                                       |
| -------- | ---------------------------------------------------------- |
| Web      | Next.js 16 (App Router), React 19, Tailwind v4, shadcn/ui  |
| Database | PostgreSQL (Supabase) via Prisma 7                         |
| Realtime | Deno WebSocket relay (`sockets/`), deployed on Deno Deploy |
| Images   | Cloudinary                                                 |
| Charts   | Recharts                                                   |

## Getting started

Prerequisites: Node 22+, PostgreSQL (local or [Supabase](https://supabase.com)), and [Deno](https://deno.com) if you want realtime locally.

```bash
git clone <repo-url> && cd LeagueCircuit
npm install

# configure
cp .env.example .env        # fill in the values (see table below)

# database
npx prisma migrate dev      # create tables
npm run seed                # admin account + 12 common games
npm run seed:demo           # optional: two REAL historical tournaments (PMGO 2026 S1) with full results

# run
npm run dev                 # web app -> http://localhost:3000
```

Sign in at `/login` with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you set before seeding.

### Realtime relay (optional in dev)

The app works without the relay - spectator pages just don't live-update. To run it:

```bash
npm run socket   # reads .env, -> ws://localhost:8000
```

Run it in a second terminal next to `npm run dev`; the app picks it up via `NEXT_PUBLIC_SOCKET_URL`.

### Local email testing (optional in dev)

Welcome and password-reset emails are sent using Resend. In local development, if `RESEND_API_KEY` is not set, outgoing emails automatically route to a local Mailpit instance instead.

To view these emails:
1. Make sure you have [Mailpit](https://github.com/axllent/mailpit) installed and running locally:
   ```bash
   mailpit
   ```
2. Open `http://localhost:8025` in your browser to view the local inbox.

### Environment variables

| Variable                                                                 | Required | Purpose                                                                   |
| ------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------- |
| `DATABASE_URL`                                                           | yes      | Postgres connection (Supabase: **pooled**, port 6543, `?pgbouncer=true`)  |
| `DIRECT_URL`                                                             | yes      | Direct connection (port 5432) - used by `prisma migrate`                  |
| `SHADOW_DATABASE_URL`                                                    | no       | Shadow database for local migrations (`prisma migrate dev`)               |
| `AUTH_SECRET`                                                            | yes      | Session signing - `openssl rand -base64 32`                               |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD`                                         | seed     | Admin account created by `npm run seed`                                   |
| `CLOUDINARY_URL` (or the 3 separate `CLOUDINARY_*` vars)                 | no       | Image uploads; unset in dev = files land in `public/uploads/`             |
| `RESEND_API_KEY` / `EMAIL_DOMAIN`                                        | no       | Welcome + password-reset emails via [Resend](https://resend.com); falls back to local Mailpit if unset |
| `MAILPIT_URL`                                                            | no       | Local Mailpit base URL (defaults to `http://localhost:8025`)              |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`                              | no       | "Continue with Google" sign-in; redirect URI is `<app-url>/api/auth/callback/google` |
| `NEXT_PUBLIC_SOCKET_URL`                                                 | no       | Relay URL (`ws://localhost:8000` locally, `wss://…` in prod)              |
| `SOCKET_BROADCAST_SECRET`                                                | no       | Bearer secret app → relay; set the same value on both sides               |
| `SOCKET_ENCRYPTION_KEY`                                                  | no       | Per-tournament AES-GCM key derivation (falls back to `AUTH_SECRET`)       |

## Testing

```bash
npm test                         # unit tests (bracket math, socket crypto)
npx tsx scripts/smoke.ts         # full engine against your DB: every format, scoring, advancement (creates data)
npx tsx scripts/socket-smoke.ts  # live loop: broadcast -> relay -> subscribe -> decrypt (relay must be running)
```

## Deployment

- **Web app**: connect the repo to [Vercel](https://vercel.com) - it builds and deploys on every push. Set the env vars above in the Vercel project.
- **Socket relay**: create an app on [Deno Deploy](https://deno.com/deploy) linked to the repo with: framework preset **None**, install/build/pre-deploy commands **blank**, app directory `sockets`, dynamic entrypoint `main.ts`. Set `SOCKET_BROADCAST_SECRET` in the app's environment variables. The relay uses Deno KV to fan events out across auto-scaled instances.

### CI / CD

Two workflows in `.github/workflows/`:

- `ci.yml` - every pull request: lint, format check, typecheck, unit tests, Next.js build, and `deno check` + `deno fmt --check` for the relay.
- `deploy.yml` - every push to `main`: the same CI, then applies pending Prisma migrations to the production database (`prisma migrate deploy`, needs the `DIRECT_URL` repository secret; skipped with a warning if unset). App deploys are handled by Vercel's and Deno Deploy's own GitHub integrations.

Deploy setup: add the repository secret `DIRECT_URL` (Supabase direct connection, port 5432) so migrations run on merge.

## Project structure

```
prisma/schema.prisma        # the whole data model (games, teams, tournaments, stages, matches, stats)
src/lib/formats.ts          # pure bracket/pairing math (round robin, elim, swiss, BR points)
src/lib/generate.ts         # turns formats into Match rows per stage
src/lib/match-engine.ts     # completion, advancement, walkovers, reopen
src/lib/socket-crypto.ts    # per-tournament AES-GCM event encryption
src/app/actions/            # server actions (all writes, admin-gated)
src/app/admin/              # organizer UI
src/app/t/[slug]/           # public spectator pages (password gate for private)
sockets/main.ts             # Deno WebSocket relay (rooms per tournament, opaque payloads)
```

## Contributing

Contributions are welcome - bug reports, fixes, new formats, translations, better bracket rendering, anything.

1. Fork and branch from `main`
2. `npm install`, make your change
3. `npm run lint && npm run format:check && npm run typecheck && npm test` (CI runs the same)
4. Open a PR with a short description of what and why

Keep PRs small and focused. For bigger ideas (new match formats, schema changes), open an issue first so we can talk it through.

## License

[MIT](LICENSE)
