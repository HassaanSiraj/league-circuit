import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getMatch, updateMatchParticipantScore, updateMatchStatus, upsertPlayerMatchStat } from "@/lib/dal/matches";
import { revalidateTournament } from "@/lib/revalidate";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string; matchId: string }> }) {
  const admin = await requireAdmin();
  const { matchId } = await params;
  const match = await getMatch(matchId, admin.id);
  if (!match) return NextResponse.json({ error: "Not your tournament." }, { status: 403 });
  if (match.status === "COMPLETED")
    return NextResponse.json({ error: "Match is completed - reopen it to edit." }, { status: 400 });

  const body = await req.json();
  // body.participants: Array<{ id, score?, placement? }>
  // body.playerStats: Array<{ playerId, kills?, deaths?, assists?, damage?, score? }>

  for (const p of match.participants) {
    const updates: { score?: number; placement?: number | null } = {};
    const ps = body.participants?.find((x: { id: string }) => x.id === p.id);
    if (ps) {
      if (ps.score != null) updates.score = Number(ps.score);
      if (ps.placement != null) updates.placement = Number(ps.placement);
    }
    if (Object.keys(updates).length) await updateMatchParticipantScore(p.id, updates);
  }

  if (body.playerStats) {
    for (const ps of body.playerStats) {
      const stats: Record<string, number> = {};
      for (const f of ["kills", "deaths", "assists", "damage", "score"] as const) {
        if (ps[f] != null && ps[f] !== "") stats[f] = Number(ps[f]);
      }
      if (Object.keys(stats).length) await upsertPlayerMatchStat(matchId, ps.playerId, stats);
    }
  }

  if (match.status === "PENDING" || match.status === "SCHEDULED") {
    await updateMatchStatus(matchId, "LIVE", match.startedAt ?? new Date());
  }

  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug, { type: "score_update", matchId });
  return NextResponse.json({ data: { ok: true } });
}
