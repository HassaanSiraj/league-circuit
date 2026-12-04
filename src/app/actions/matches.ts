"use server";

import { requireAdmin } from "@/lib/auth";
import { revalidateTournament } from "@/lib/revalidate";
import * as engine from "@/lib/match-engine";
import { num, opt, s, type ActionState } from "@/lib/form";
import {
  getMatch,
  updateMatchParticipantScore,
  upsertPlayerMatchStat,
  updateMatchStatus,
  updateMatchDetails as dalUpdateMatchDetails,
} from "@/lib/dal/matches";

// scores / placements / per-player stats - save without completing (live updates)
export async function saveMatchReport(matchId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const match = await getMatch(matchId, admin.id);
  if (!match) return { error: "Not your tournament." };
  if (match.status === "COMPLETED") return { error: "Match is completed - reopen it to edit." };

  for (const p of match.participants) {
    const score = num(formData, `score_${p.id}`);
    const placement = num(formData, `placement_${p.id}`);
    const updates: { score?: number; placement?: number | null } = {};
    if (score != null) updates.score = score;
    if (placement != null) updates.placement = placement;
    if (Object.keys(updates).length) await updateMatchParticipantScore(p.id, updates);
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
    await upsertPlayerMatchStat(matchId, playerId, stats);
  }

  if (match.status === "PENDING" || match.status === "SCHEDULED") {
    await updateMatchStatus(matchId, "LIVE", match.startedAt ?? new Date());
  }
  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug, { type: "score_update", matchId });
  return { ok: true };
}

export async function completeMatchAction(
  matchId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const match = await getMatch(matchId, admin.id);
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
  const admin = await requireAdmin();
  const match = await getMatch(matchId, admin.id);
  if (!match) return;
  await engine.reopenMatch(matchId);
  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug, { type: "match_reopened", matchId });
}

export async function setMatchLive(matchId: string) {
  const admin = await requireAdmin();
  const match = await getMatch(matchId, admin.id);
  if (!match) return;
  await updateMatchStatus(matchId, "LIVE", new Date());
  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug, { type: "match_live", matchId });
}

export async function updateMatchDetails(
  matchId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const roomId = s(formData, "roomId");
  const roomPassword = s(formData, "roomPassword");
  const result = await dalUpdateMatchDetails(matchId, admin.id, {
    name: opt(formData, "name"),
    scheduledAt: opt(formData, "scheduledAt") ? new Date(s(formData, "scheduledAt")) : null,
    venue: opt(formData, "venue"),
    bestOf: num(formData, "bestOf") ?? undefined,
    lobbyInfo: roomId || roomPassword ? { roomId, roomPassword } : undefined,
    notes: opt(formData, "notes"),
  });
  if (!result) return { error: "Not your tournament." };
  revalidateTournament(result.stage.tournamentId, result.stage.tournament.slug);
  return { ok: true };
}
