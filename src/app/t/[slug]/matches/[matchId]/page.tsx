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

  const isBr = match.participants.length > 2;
  const label = match.name ?? (match.round ? `Round ${match.round} · Match ${(match.position ?? 0) + 1}` : "Match");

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
              ` · ${match.scheduledAt.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}`}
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
            <CardTitle>Lobby result</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead className="text-right">Kills</TableHead>
                  <TableHead className="text-right">Points</TableHead>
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
        <h2 className="text-lg font-semibold">Scorecard</h2>
        <Scorecard rows={match.playerStats} />
      </section>
    </>
  );
}
