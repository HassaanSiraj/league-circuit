"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidateTournament } from "@/lib/revalidate";
import * as engine from "@/lib/match-engine";
import { num, opt, s, type ActionState } from "@/lib/form";

// resolves the match AND verifies the caller owns its tournament
async function ownedMatch(matchId: string) {
  const admin = await requireAdmin();
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: { participants: true, stage: { include: { tournament: true } } },
  });
  if (!match || match.stage.tournament.createdById !== admin.id) return null;
  return match;
}

// scores / placements / per-player stats - save without completing (live updates)
export async function saveMatchReport(matchId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const match = await ownedMatch(matchId);
  if (!match) return { error: "Not your tournament." };
  if (match.status === "COMPLETED") return { error: "Match is completed - reopen it to edit." };

  for (const p of match.participants) {
    const score = num(formData, `score_${p.id}`);
    const placement = num(formData, `placement_${p.id}`);
    await prisma.matchParticipant.update({
      where: { id: p.id },
      data: { score: score ?? p.score, placement: placement ?? p.placement },
    });
  }

  // player stat rows: ps_<playerId>_<field>
  const byPlayer = new Map<string, Record<string, number>>();
  for (const [key, value] of formData.entries()) {
    const m = key.match(/^ps_(.+)_(kills|deaths|assists|damage|score)$/);
    if (!m || typeof value !== "string" || value.trim() === "") continue;
    const n = Number(value);
    if (!Number.isFinite(n)) continue;
    const statObj = byPlayer.get(m[1]) ?? {};
    statObj[m[2]] = n;
    byPlayer.set(m[1], statObj);
  }
  for (const [playerId, stats] of byPlayer) {
    await prisma.playerMatchStat.upsert({
      where: { matchId_playerId_gameNumber: { matchId, playerId, gameNumber: 0 } },
      update: stats,
      create: { matchId, playerId, gameNumber: 0, ...stats },
    });
  }

  if (match.status === "PENDING" || match.status === "SCHEDULED") {
    await prisma.match.update({
      where: { id: matchId },
      data: { status: "LIVE", startedAt: match.startedAt ?? new Date() },
    });
  }
  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug, { type: "score_update", matchId });
  return { ok: true };
}

export async function completeMatchAction(
  matchId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const match = await ownedMatch(matchId);
  if (!match) return { error: "Not your tournament." };
  if (match.participants.length < 1) return { error: "No participants yet." };

  const choice = s(formData, "winner"); // participantId | "draw" | "" (auto)
  let winnerId: string | null = null;
  if (choice === "draw") {
    const isElim = match.winnerNextMatchId || match.bracket;
    if (isElim) return { error: "Elimination matches need a winner." };
  } else if (choice) {
    winnerId = choice;
  } else if (match.participants.length === 2) {
    const [a, b] = match.participants;
    if (a.score === b.score) return { error: "Scores are tied - pick a winner or mark a draw." };
    winnerId = a.score > b.score ? a.tournamentTeamId : b.tournamentTeamId;
  }
  await engine.completeMatch(matchId, winnerId);
  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug, { type: "match_completed", matchId });
  return { ok: true };
}

export async function reopenMatchAction(matchId: string) {
  const match = await ownedMatch(matchId);
  if (!match) return;
  await engine.reopenMatch(matchId);
  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug, { type: "match_reopened", matchId });
}

export async function setMatchLive(matchId: string) {
  const match = await ownedMatch(matchId);
  if (!match) return;
  await prisma.match.update({ where: { id: matchId }, data: { status: "LIVE", startedAt: new Date() } });
  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug, { type: "match_live", matchId });
}

export async function updateMatchDetails(
  matchId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const match = await ownedMatch(matchId);
  if (!match) return { error: "Not your tournament." };
  const roomId = s(formData, "roomId");
  const roomPassword = s(formData, "roomPassword");
  await prisma.match.update({
    where: { id: matchId },
    data: {
      name: opt(formData, "name"),
      scheduledAt: opt(formData, "scheduledAt") ? new Date(s(formData, "scheduledAt")) : null,
      venue: opt(formData, "venue"),
      bestOf: num(formData, "bestOf") ?? match.bestOf,
      lobbyInfo: roomId || roomPassword ? { roomId, roomPassword } : undefined,
      notes: opt(formData, "notes"),
    },
  });
  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug);
  return { ok: true };
}
