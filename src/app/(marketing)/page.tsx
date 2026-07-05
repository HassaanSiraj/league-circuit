import Link from "next/link";
import { BarChart3, GitBranch, Lock, Radio, ShieldCheck, Swords, Trophy, UserPlus, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { EntityAvatar } from "@/components/entity-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// live tournament list must be fresh per request, never baked at build time
export const dynamic = "force-dynamic";

const features = [
  {
    icon: GitBranch,
    title: "Every format",
    text: "Single & double elimination, round robin, swiss, groups + knockout, and battle-royale points races.",
  },
  {
    icon: Radio,
    title: "Live for spectators",
    text: "Scores, brackets, and standings update in realtime over encrypted WebSockets — no refresh needed.",
  },
  {
    icon: Trophy,
    title: "PUBG-style scoring",
    text: "Placement + kill points computed automatically, per-lobby results, and a running leaderboard.",
  },
  {
    icon: BarChart3,
    title: "Stats & charts",
    text: "Per-player scorecards, top-fragger charts, and points-progression graphs across the event.",
  },
  {
    icon: Users,
    title: "Teams & rosters",
    text: "Captains, subs, and coaches. Per-game player profiles with IGNs, avatars, and team logos.",
  },
  {
    icon: Lock,
    title: "Public or private",
    text: "Share a link and anyone can watch — or set a viewer password and keep it invite-only.",
  },
];

const formats = [
  { name: "Single elimination", hint: "Classic knockout bracket with byes handled for you" },
  { name: "Double elimination", hint: "Upper + lower bracket, grand final wired automatically" },
  { name: "Round robin", hint: "Everyone plays everyone, league table with W/D/L" },
  { name: "Swiss", hint: "Paired by standings each round, rematches avoided" },
  { name: "Groups + knockout", hint: "Seeded groups feed a cross-paired playoff bracket" },
  { name: "Points race", hint: "BR lobbies scored by placement and kills" },
];

const steps = [
  {
    icon: UserPlus,
    title: "Set it up",
    text: "Create the tournament, pick a game and format, register teams. Only names are required.",
  },
  {
    icon: Swords,
    title: "Run the matches",
    text: "Generate the bracket in one click, enter scores as games finish — winners advance automatically.",
  },
  {
    icon: ShieldCheck,
    title: "Share the link",
    text: "Spectators watch everything live at your tournament's URL. No accounts, no installs.",
  },
];

async function publicTournaments() {
  try {
    return await prisma.tournament.findMany({
      where: { visibility: "PUBLIC", status: { in: ["REGISTRATION", "LIVE", "COMPLETED"] } },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 6,
      include: { game: true, _count: { select: { teams: true } } },
    });
  } catch {
    return []; // landing page must render even if the DB is unreachable
  }
}

export default async function LandingPage() {
  const tournaments = await publicTournaments();
  const live = tournaments.filter((t) => t.status === "LIVE");

  return (
    <main>
      {/* hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_at_top,--theme(--color-primary/15%),transparent_65%)]"
        />
        <div className="stagger relative mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 py-16 text-center sm:px-6 sm:py-24">
          <Badge variant="outline" className="gap-1.5">
            <span className="size-1.5 animate-pulse rounded-full bg-destructive" />
            open-source · esports-first
          </Badge>
          <h1 className="animate-rise max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
            Run tournaments people actually <span className="text-gradient">watch</span>
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            PUBG, CS2, Valorant, Dota 2 — from community cups to pro circuits. Brackets, live scores, scorecards, and
            stats, shareable with a single link. Spectators never need an account.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" nativeButton={false} render={<Link href="/login" />}>
              Host a tournament
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<Link href="#tournaments" />}>
              Watch one live
            </Button>
          </div>
        </div>
      </section>

      {/* public tournaments */}
      <section id="tournaments" className="mx-auto max-w-5xl scroll-mt-20 px-6 pb-20">
        <div className="mb-4 flex items-center gap-2">
          <h2 className="text-xl font-semibold">Happening now</h2>
          {live.length > 0 && <span className="size-2 animate-pulse rounded-full bg-destructive" />}
        </div>
        {tournaments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No public tournaments yet — sign in and create the first one.</p>
        ) : (
          <div className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tournaments.map((t) => (
              <Link key={t.id} href={`/t/${t.slug}`}>
                <Card className="card-lift h-full">
                  <CardContent className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <EntityAvatar src={t.bannerUrl ?? t.game.iconUrl} name={t.name} />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{t.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {t.game.name} · {t._count.teams} teams
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={t.status} />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* features */}
      <section id="features" className="border-t bg-card/40">
        <div className="mx-auto max-w-5xl scroll-mt-20 px-6 py-20">
          <h2 className="mb-8 text-center text-3xl font-semibold tracking-tight">Everything a tournament needs</h2>
          <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <Card key={title}>
                <CardContent className="flex flex-col gap-2">
                  <Icon className="size-5 text-primary" />
                  <h3 className="font-medium">{title}</h3>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* formats */}
      <section id="formats" className="mx-auto max-w-5xl scroll-mt-20 px-6 py-20">
        <h2 className="mb-8 text-center text-3xl font-semibold tracking-tight">Pick a format, get a bracket</h2>
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {formats.map((f) => (
            <div key={f.name} className="flex items-baseline justify-between gap-4 border-b pb-3">
              <span className="font-medium">{f.name}</span>
              <span className="text-right text-sm text-muted-foreground">{f.hint}</span>
            </div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="border-t bg-card/40">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <h2 className="mb-10 text-center text-3xl font-semibold tracking-tight">Live in three steps</h2>
          <div className="stagger grid gap-8 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="flex flex-col items-center gap-3 text-center">
                <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-medium">
                  {i + 1}. {title}
                </h3>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-6 py-20 text-center">
        <h2 className="text-3xl font-semibold tracking-tight">Your next tournament starts here</h2>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">
          Free and open source. Self-host it, fork it, or just run your league on it.
        </p>
        <Button size="lg" className="mt-6" nativeButton={false} render={<Link href="/login" />}>
          Get started
        </Button>
      </section>
    </main>
  );
}
