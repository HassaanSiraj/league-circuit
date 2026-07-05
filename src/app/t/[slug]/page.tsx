import { notFound } from "next/navigation";
import { CalendarClock, Trophy } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { TopPlayersChart, TrendChart } from "@/components/charts";
import { EntityAvatar } from "@/components/entity-avatar";
import { MatchRow } from "@/components/match-row";
import { StageView, type StageViewData } from "@/components/stage-view";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getServerTranslation } from "@/lib/i18n";

interface Analytics {
  pointsProgression: { data: Record<string, number | string>[]; series: string[] };
  teamKills: { data: Record<string, number | string>[]; series: string[] };
  playerKills: { data: Record<string, number | string>[]; series: string[] };
}

export default async function PublicTournamentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tournament = await prisma.tournament.findUnique({
    where: { slug },
    include: {
      teams: {
        orderBy: [{ seed: { sort: "asc", nulls: "last" } }, { id: "asc" }],
        include: { team: { include: { members: { include: { player: true } } } } },
      },
      stages: {
        orderBy: { order: "asc" },
        include: {
          groups: { include: { teams: true } },
          matches: {
            orderBy: [{ round: "asc" }, { position: "asc" }],
            include: { participants: { include: { team: { include: { team: true } } } } },
          },
        },
      },
    },
  });
  if (!tournament) notFound();

  const { t } = await getServerTranslation();
  const linkBase = `/t/${slug}/matches`;
  const teamLookup = Object.fromEntries(
    tournament.teams.map((tt) => [tt.id, { name: tt.team.name, tag: tt.team.tag, logoUrl: tt.team.logoUrl }]),
  );
  const label = (ttId: string) => teamLookup[ttId]?.tag ?? teamLookup[ttId]?.name ?? "?";
  const allMatches = tournament.stages.flatMap((st) => st.matches);
  const liveMatches = allMatches.filter((m) => m.status === "LIVE");
  const upNext = allMatches
    .filter((m) => m.status === "SCHEDULED" && m.participants.length >= 2)
    .sort((a, b) => (a.scheduledAt?.getTime() ?? Infinity) - (b.scheduledAt?.getTime() ?? Infinity))
    .slice(0, 4);
  const podium = [1, 2, 3]
    .map((rank) => tournament.teams.find((tt) => tt.finalRank === rank))
    .filter((tt) => tt !== undefined);

  // ---- BR analytics: points / team kills / player kills over the matches ----
  const brStage = tournament.stages.find(
    (st) => st.type === "LEADERBOARD" && st.matches.some((m) => m.status === "COMPLETED"),
  );
  let analytics: Analytics | null = null;
  if (brStage) {
    const lobbies = brStage.matches.filter((m) => m.status === "COMPLETED");
    const labels = lobbies.map((m) => m.name ?? `M${m.round}`);

    const totals = new Map<string, number>();
    for (const m of lobbies)
      for (const p of m.participants)
        totals.set(p.tournamentTeamId, (totals.get(p.tournamentTeamId) ?? 0) + (p.points ?? 0));
    const topTeams = [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([id]) => id);

    const running = new Map<string, number>();
    const pointsRows: Record<string, number | string>[] = [];
    const killRows: Record<string, number | string>[] = [];
    lobbies.forEach((m, i) => {
      const pointsRow: Record<string, number | string> = { label: labels[i] };
      const killRow: Record<string, number | string> = { label: labels[i] };
      for (const p of m.participants) {
        running.set(p.tournamentTeamId, (running.get(p.tournamentTeamId) ?? 0) + (p.points ?? 0));
        if (topTeams.includes(p.tournamentTeamId)) killRow[label(p.tournamentTeamId)] = p.score;
      }
      for (const id of topTeams) pointsRow[label(id)] = running.get(id) ?? 0;
      pointsRows.push(pointsRow);
      killRows.push(killRow);
    });

    // player kills per lobby, top 10 by total
    const stats = await prisma.playerMatchStat.findMany({
      where: { matchId: { in: lobbies.map((m) => m.id) } },
      include: { player: true },
    });
    const byPlayer = new Map<string, { name: string; total: number; perMatch: Map<string, number> }>();
    for (const s of stats) {
      const name = s.player.nickname ?? s.player.name;
      const entry = byPlayer.get(s.playerId) ?? { name, total: 0, perMatch: new Map() };
      entry.total += s.kills ?? 0;
      entry.perMatch.set(s.matchId, s.kills ?? 0);
      byPlayer.set(s.playerId, entry);
    }
    const topFraggers = [...byPlayer.values()].sort((a, b) => b.total - a.total).slice(0, 10);
    const playerRows = lobbies.map((m, i) => {
      const row: Record<string, number | string> = { label: labels[i] };
      for (const p of topFraggers) row[p.name] = p.perMatch.get(m.id) ?? 0;
      return row;
    });

    analytics = {
      pointsProgression: { data: pointsRows, series: topTeams.map(label) },
      teamKills: { data: killRows, series: topTeams.map(label) },
      playerKills: { data: playerRows, series: topFraggers.map((p) => p.name) },
    };
  }

  // top players overall (kills for most esports, score/goals as fallback)
  const statTotals = await prisma.playerMatchStat.groupBy({
    by: ["playerId"],
    where: { match: { stage: { tournamentId: tournament.id } } },
    _sum: { kills: true, score: true },
  });
  const useKills = statTotals.some((k) => (k._sum.kills ?? 0) > 0);
  const rankedTotals = statTotals
    .map((k) => ({ playerId: k.playerId, value: (useKills ? k._sum.kills : k._sum.score) ?? 0 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
  const topPlayerRecords = await prisma.player.findMany({ where: { id: { in: rankedTotals.map((k) => k.playerId) } } });
  const topPlayers = rankedTotals
    .filter((k) => k.value > 0)
    .map((k) => ({
      name:
        topPlayerRecords.find((p) => p.id === k.playerId)?.nickname ??
        topPlayerRecords.find((p) => p.id === k.playerId)?.name ??
        "?",
      value: k.value,
    }));

  return (
    <>
      {tournament.description && (
        <p className="max-w-3xl break-words text-sm text-muted-foreground">{tournament.description}</p>
      )}

      {podium.length > 0 && (
        <section className="animate-rise relative overflow-hidden rounded-xl border bg-card p-6">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,--theme(--color-chart-4/12%),transparent_60%)]"
          />
          <div className="relative flex flex-wrap items-center gap-x-10 gap-y-4">
            <div className="flex items-center gap-4">
              <span className="grid size-12 place-items-center rounded-xl bg-chart-4/15 text-chart-4 ring-1 ring-chart-4/40">
                <Trophy className="size-6" />
              </span>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-widest text-chart-4">{t("common.champion")}</p>
                <p className="flex items-center gap-2 font-heading text-2xl font-semibold">
                  <EntityAvatar src={podium[0].team.logoUrl} name={podium[0].team.name} className="size-7" />
                  {podium[0].team.name}
                </p>
              </div>
            </div>
            <div className="flex gap-8">
              {podium.slice(1).map((tt) => (
                <div key={tt.id}>
                  <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                    {tt.finalRank === 2 ? t("common.runnerUp") : t("common.thirdPlace")}
                  </p>
                  <p className="flex items-center gap-2 font-heading font-medium">
                    <EntityAvatar src={tt.team.logoUrl} name={tt.team.name} className="size-5" />
                    {tt.team.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {liveMatches.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <span className="size-2 animate-pulse rounded-full bg-destructive" /> {t("common.liveNow")}
          </h2>
          <div className="stagger grid gap-2">
            {liveMatches.map((m) => (
              <MatchRow key={m.id} match={m} href={`${linkBase}/${m.id}`} />
            ))}
          </div>
        </section>
      )}

      {upNext.length > 0 && tournament.status !== "COMPLETED" && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <CalendarClock className="size-4 text-primary" /> {t("common.upNext")}
          </h2>
          <div className="stagger grid gap-2">
            {upNext.map((m) => (
              <MatchRow key={m.id} match={m} href={`${linkBase}/${m.id}`} />
            ))}
          </div>
        </section>
      )}

      {tournament.stages.map((stage) => (
        <section key={stage.id} className="animate-rise space-y-3">
          <h2 className="text-lg font-semibold">{stage.name}</h2>
          <StageView
            stage={stage as unknown as StageViewData}
            teamLookup={teamLookup}
            pointsConfig={tournament.pointsConfig}
            linkBase={linkBase}
            qualifyHighlight={1}
          />
        </section>
      ))}

      {(analytics || topPlayers.length > 0) && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{t("common.analytics")}</h2>
          <div className="stagger grid gap-6 lg:grid-cols-2">
            {analytics && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>{t("analytics.pointsProgression")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <TrendChart data={analytics.pointsProgression.data} series={analytics.pointsProgression.series} />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>{t("analytics.teamKillsPerMatch")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <TrendChart data={analytics.teamKills.data} series={analytics.teamKills.series} />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>{t("analytics.playerKillsPerMatch")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <TrendChart data={analytics.playerKills.data} series={analytics.playerKills.series} />
                  </CardContent>
                </Card>
              </>
            )}
            {topPlayers.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>{useKills ? t("analytics.topPlayersKills") : t("analytics.topScorers")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <TopPlayersChart
                    data={topPlayers}
                    unit={useKills ? t("matches.kills").toLowerCase() : t("analytics.goals")}
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("common.teams")}</h2>
        <div className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tournament.teams.map((tt) => (
            <Card key={tt.id} className="card-lift">
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <EntityAvatar src={tt.team.logoUrl} name={tt.team.name} />
                    <div>
                      <p className="font-heading font-medium">{tt.team.name}</p>
                      {tt.team.tag && <p className="text-xs text-muted-foreground">[{tt.team.tag}]</p>}
                    </div>
                  </div>
                  {tt.finalRank && (
                    <Badge variant={tt.finalRank === 1 ? "default" : "secondary"}>#{tt.finalRank}</Badge>
                  )}
                </div>
                {tt.team.members.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {tt.team.members.map((m) => m.player.nickname ?? m.player.name).join(" · ")}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {tournament.rules && (
        <details className="rounded-md border bg-card p-4 text-sm">
          <summary className="cursor-pointer font-medium">{t("common.rules")}</summary>
          <p className="mt-2 whitespace-pre-wrap text-muted-foreground">{tournament.rules}</p>
        </details>
      )}
    </>
  );
}
