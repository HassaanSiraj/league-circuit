import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { EntityAvatar } from "@/components/entity-avatar";
import { Scorecard } from "@/components/scorecard";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { getServerTranslation } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; matchId: string }>;
}): Promise<Metadata> {
  const { slug, matchId } = await params;
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    select: {
      name: true,
      round: true,
      position: true,
      status: true,
      stage: {
        select: {
          name: true,
          tournament: {
            select: {
              slug: true,
              name: true,
              bannerUrl: true,
              game: { select: { name: true } },
            },
          },
        },
      },
      participants: {
        select: {
          team: {
            select: {
              team: {
                select: {
                  name: true,
                  tag: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!match || match.stage.tournament.slug !== slug) return {};

  const tournamentName = match.stage.tournament.name;
  const gameName = match.stage.tournament.game.name;
  const bannerUrl = match.stage.tournament.bannerUrl;
  const participantNames = match.participants.map((p) => p.team.team.name);
  const participantTags = match.participants.map((p) => p.team.team.tag).filter(Boolean) as string[];

  // Define match name label
  let matchLabel = match.name;
  if (!matchLabel) {
    matchLabel = match.round ? `Round ${match.round} Match ${(match.position ?? 0) + 1}` : "Match";
  }

  let title = `${matchLabel} | ${tournamentName}`;
  if (match.participants.length === 2) {
    const t1 = match.participants[0].team.team.tag || match.participants[0].team.team.name;
    const t2 = match.participants[1].team.team.tag || match.participants[1].team.team.name;
    title = `${t1} vs ${t2} - ${matchLabel} | ${tournamentName}`;
  }

  const description = `Follow the ${matchLabel} (${gameName}) in the ${tournamentName} tournament. Status: ${match.status}. See player statistics, live scores, and brackets.`;

  return {
    title,
    description,
    keywords: [
      ...participantNames,
      ...participantTags,
      matchLabel,
      tournamentName,
      gameName,
      "esports match",
      "live score",
      "player stats",
      "scorecard",
      "gaming",
      "first person shooter",
      "third person shooter",
      "FPS",
      "TPS",
      "battle royale",
      "MOBA",
      "online match",
      "free brackets",
    ],
    openGraph: {
      title,
      description,
      type: "website",
      images: bannerUrl
        ? [
            {
              url: bannerUrl,
              alt: title,
            },
          ]
        : [
            {
              url: "/og-image.png",
              width: 1200,
              height: 630,
              alt: title,
            },
          ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: bannerUrl ? [bannerUrl] : ["/og-image.png"],
    },
    alternates: {
      canonical: `/t/${slug}/matches/${matchId}`,
    },
  };
}

export default async function PublicMatchPage({ params }: { params: Promise<{ slug: string; matchId: string }> }) {
  const { slug, matchId } = await params;
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      stage: { include: { tournament: true } },
      participants: {
        orderBy: [{ placement: "asc" }, { slot: "asc" }],
        include: { team: { include: { team: true } } },
      },
      playerStats: { where: { gameNumber: 0 }, include: { player: true } },
    },
  });
  if (!match || match.stage.tournament.slug !== slug) notFound();

  const { t, locale } = await getServerTranslation();
  const isBr = match.participants.length > 2;
  const label =
    match.name ??
    (match.round
      ? t("matches.roundMatch", { round: match.round, position: (match.position ?? 0) + 1 })
      : t("matches.match"));

  return (
    <>
      <div className="flex items-center gap-3">
        <Link href={`/t/${slug}`} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            {label}
            <StatusBadge status={match.status} />
          </h1>
          <p className="text-sm text-muted-foreground">
            {match.stage.name}
            {match.bestOf > 1 && ` · Bo${match.bestOf}`}
            {match.venue && ` · ${match.venue}`}
            {match.scheduledAt &&
              ` · ${match.scheduledAt.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })}`}
          </p>
        </div>
      </div>

      {!isBr && match.participants.length > 0 && (
        <div className="animate-rise relative overflow-hidden rounded-xl border bg-card p-6 sm:p-10">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,--theme(--color-primary/10%),transparent_70%)]"
          />
          <div className="relative flex items-center justify-center gap-4 sm:gap-10">
            {match.participants.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 sm:gap-5">
                {i === 1 && (
                  <span className="font-heading text-xl font-semibold uppercase tracking-widest text-muted-foreground">
                    vs
                  </span>
                )}
                <div className={cn("flex items-center gap-2 sm:gap-4", i === 1 && "flex-row-reverse")}>
                  <EntityAvatar src={p.team.team.logoUrl} name={p.team.team.name} className="size-10 sm:size-14" />
                  <div className={cn(i === 1 && "text-right")}>
                    <p className={cn("font-heading font-semibold", p.isWinner && "text-chart-3")}>{p.team.team.name}</p>
                    <p
                      className={cn(
                        "font-heading text-4xl font-bold tabular-nums sm:text-5xl",
                        p.isWinner && "text-chart-3",
                      )}
                    >
                      {p.score}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {match.notes && <p className="text-center text-sm text-muted-foreground">{match.notes}</p>}

      {isBr && (
        <Card>
          <CardHeader>
            <CardTitle>{t("matches.lobbyResult")}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>{t("matches.team")}</TableHead>
                  <TableHead className="text-right">{t("matches.kills")}</TableHead>
                  <TableHead className="text-right">{t("matches.points")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {match.participants.map((p) => (
                  <TableRow key={p.id} className={cn(p.placement === 1 && "bg-chart-3/5")}>
                    <TableCell className="tabular-nums text-muted-foreground">{p.placement ?? "–"}</TableCell>
                    <TableCell>
                      <span className="flex items-center gap-2">
                        <EntityAvatar src={p.team.team.logoUrl} name={p.team.team.name} className="size-6" />
                        <span className="font-medium">{p.team.team.name}</span>
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{p.score}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{p.points ?? "–"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <section className="animate-rise space-y-3">
        <h2 className="text-lg font-semibold">{t("matches.scorecard")}</h2>
        <Scorecard rows={match.playerStats} />
      </section>
    </>
  );
}
