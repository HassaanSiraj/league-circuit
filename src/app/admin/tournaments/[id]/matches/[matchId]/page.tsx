import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { completeMatchAction, reopenMatchAction, saveMatchReport, updateMatchDetails } from "@/app/actions/matches";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ConfirmButton } from "@/components/confirm-button";
import { EntityAvatar } from "@/components/entity-avatar";
import { NativeSelect } from "@/components/native-select";
import { Scorecard } from "@/components/scorecard";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getServerTranslation } from "@/lib/i18n";

function toLocalInput(d: Date | null) {
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default async function MatchAdminPage({ params }: { params: Promise<{ id: string; matchId: string }> }) {
  const admin = await requireAdmin();
  const { id, matchId } = await params;
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      stage: { include: { tournament: { include: { game: true } } } },
      participants: {
        orderBy: { slot: "asc" },
        include: { team: { include: { team: { include: { members: { include: { player: true } } } } } } },
      },
      playerStats: { where: { gameNumber: 0 }, include: { player: true } },
    },
  });
  if (!match || match.stage.tournamentId !== id || match.stage.tournament.createdById !== admin.id) notFound();

  const { tournament } = match.stage;
  const isBr = match.stage.type === "LEADERBOARD" || tournament.game.kind !== "HEAD_TO_HEAD";
  const isElim = !!match.winnerNextMatchId || !!match.bracket;
  const lobby = (match.lobbyInfo ?? {}) as { roomId?: string; roomPassword?: string };
  const { t } = await getServerTranslation();

  const label =
    match.name ??
    (match.round
      ? t("matches.roundMatch", { round: match.round, position: (match.position ?? 0) + 1 })
      : t("matches.match"));
  const statsByPlayer = new Map(match.playerStats.map((ps) => [ps.playerId, ps]));
  const done = match.status === "COMPLETED";

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href={`/admin/tournaments/${id}`} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-5" />
          </Link>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-semibold">
              {label}
              <StatusBadge status={match.status} />
            </h1>
            <p className="text-sm text-muted-foreground">
              {tournament.name} · {match.stage.name}
              {match.bestOf > 1 && ` · Bo${match.bestOf}`}
            </p>
          </div>
        </div>
        {done && (
          <ConfirmButton
            variant="outline"
            size="sm"
            confirmText={t("matches.reopenConfirm")}
            action={reopenMatchAction.bind(null, matchId)}
          >
            <RotateCcw className="size-3.5" /> {t("matches.reopenButton")}
          </ConfirmButton>
        )}
      </div>

      {match.participants.length === 0 && <p className="text-sm text-muted-foreground">{t("matches.waitingTeams")}</p>}

      {match.participants.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t("matches.scoreTitle")}</CardTitle>
            <CardDescription>
              {isBr ? t("matches.scoreBrDesc") : t("matches.scoreH2hDesc")}
              {t("matches.playerStatsOptional")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ActionForm
              action={saveMatchReport.bind(null, matchId)}
              className="grid gap-4"
              successMessage={t("matches.scoresSavedSuccess")}
            >
              <div className="grid gap-2">
                {match.participants.map((p) => (
                  <div key={p.id} className="rounded-md border">
                    <div className="flex items-center justify-between gap-3 px-4 py-2">
                      <div className="flex items-center gap-2">
                        <EntityAvatar src={p.team.team.logoUrl} name={p.team.team.name} className="size-6" />
                        <span className="font-medium">{p.team.team.name}</span>
                        {p.isWinner && (
                          <span className="text-xs font-medium text-chart-3">{t("matches.winnerBadge")}</span>
                        )}
                        {isBr && p.points != null && (
                          <span className="text-xs text-muted-foreground">{p.points} pts</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {isBr && (
                          <>
                            <Label className="text-xs text-muted-foreground">{t("matches.placeLabel")}</Label>
                            <Input
                              name={`placement_${p.id}`}
                              type="number"
                              min={1}
                              defaultValue={p.placement ?? ""}
                              className="w-16 text-right"
                              disabled={done}
                            />
                          </>
                        )}
                        <Label className="text-xs text-muted-foreground">
                          {isBr ? t("matches.kills") : t("matches.scoreLabel")}
                        </Label>
                        <Input
                          name={`score_${p.id}`}
                          type="number"
                          min={0}
                          defaultValue={p.score}
                          className="w-16 text-right"
                          disabled={done}
                        />
                      </div>
                    </div>
                    {p.team.team.members.length > 0 && (
                      <details className="overflow-x-auto border-t px-4 py-2">
                        <summary className="cursor-pointer text-xs text-muted-foreground">
                          {t("matches.playerStatsCount", { count: p.team.team.members.length })}
                        </summary>
                        <div className="mt-2 grid min-w-[420px] gap-1.5">
                          <div className="grid grid-cols-[1fr_repeat(4,4rem)] gap-2 text-xs text-muted-foreground">
                            <span />
                            <span className="text-center">{t("matches.kills")}</span>
                            <span className="text-center">{t("matches.deaths")}</span>
                            <span className="text-center">{t("matches.assists")}</span>
                            <span className="text-center">{t("matches.damage")}</span>
                          </div>
                          {p.team.team.members.map(({ player }) => {
                            const st = statsByPlayer.get(player.id);
                            return (
                              <div
                                key={player.id}
                                className="grid grid-cols-[1fr_repeat(4,4rem)] items-center gap-2 text-sm"
                              >
                                <span className="truncate">{player.nickname ?? player.name}</span>
                                {(["kills", "deaths", "assists", "damage"] as const).map((f) => (
                                  <Input
                                    key={f}
                                    name={`ps_${player.id}_${f}`}
                                    type="number"
                                    min={0}
                                    defaultValue={st?.[f] ?? ""}
                                    className="h-7 text-right"
                                    disabled={done}
                                  />
                                ))}
                              </div>
                            );
                          })}
                        </div>
                      </details>
                    )}
                  </div>
                ))}
              </div>
              {!done && <SubmitButton className="justify-self-start">{t("matches.saveScoresButton")}</SubmitButton>}
            </ActionForm>

            {!done && (
              <ActionForm
                action={completeMatchAction.bind(null, matchId)}
                className="mt-4 flex items-end gap-2 border-t pt-4"
                successMessage={t("matches.matchCompletedSuccess")}
              >
                <div className="grid flex-1 gap-1">
                  <Label className="text-xs text-muted-foreground">{t("matches.winnerLabel")}</Label>
                  <NativeSelect name="winner" defaultValue="">
                    <option value="">{isBr ? t("matches.autoBr") : t("matches.autoH2h")}</option>
                    {match.participants.map((p) => (
                      <option key={p.id} value={p.tournamentTeamId}>
                        {p.team.team.name}
                      </option>
                    ))}
                    {!isElim && match.participants.length === 2 && <option value="draw">{t("matches.draw")}</option>}
                  </NativeSelect>
                </div>
                <SubmitButton variant="default">{t("matches.completeMatchButton")}</SubmitButton>
              </ActionForm>
            )}
          </CardContent>
        </Card>
      )}

      {match.playerStats.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{t("matches.scorecard")}</h2>
          <Scorecard rows={match.playerStats} />
        </section>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("matches.detailsTitle")}</CardTitle>
          <CardDescription>{t("matches.detailsDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <ActionForm
            action={updateMatchDetails.bind(null, matchId)}
            className="grid gap-4"
            successMessage={t("matches.detailsSavedSuccess")}
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="grid gap-2">
                <Label htmlFor="m-name">{t("matches.labelInput")}</Label>
                <Input id="m-name" name="name" placeholder="Semi-final 1" defaultValue={match.name ?? ""} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="m-sched">{t("matches.scheduledInput")}</Label>
                <Input
                  id="m-sched"
                  name="scheduledAt"
                  type="datetime-local"
                  defaultValue={toLocalInput(match.scheduledAt)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="m-venue">{t("matches.mapVenueInput")}</Label>
                <Input id="m-venue" name="venue" placeholder="Erangel" defaultValue={match.venue ?? ""} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="m-bestof">{t("matches.bestOfInput")}</Label>
                <Input id="m-bestof" name="bestOf" type="number" min={1} step={2} defaultValue={match.bestOf} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="m-room">{t("matches.roomIdInput")}</Label>
                <Input id="m-room" name="roomId" defaultValue={lobby.roomId ?? ""} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="m-roompass">{t("matches.roomPasswordInput")}</Label>
                <Input id="m-roompass" name="roomPassword" defaultValue={lobby.roomPassword ?? ""} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="m-notes">{t("matches.notesInput")}</Label>
              <Input id="m-notes" name="notes" defaultValue={match.notes ?? ""} />
            </div>
            <SubmitButton variant="outline" className="justify-self-start">
              {t("matches.saveDetailsButton")}
            </SubmitButton>
          </ActionForm>
        </CardContent>
      </Card>
    </div>
  );
}
