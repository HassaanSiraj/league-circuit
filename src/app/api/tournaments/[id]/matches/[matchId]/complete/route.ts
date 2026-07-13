import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getMatch } from "@/lib/dal/matches";
import * as engine from "@/lib/match-engine";
import { revalidateTournament } from "@/lib/revalidate";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string; matchId: string }> }) {
  const admin = await requireAdmin();
  const { matchId } = await params;
  const match = await getMatch(matchId, admin.id);
  if (!match) return NextResponse.json({ error: "Not your tournament." }, { status: 403 });
  if (match.participants.length < 1) return NextResponse.json({ error: "No participants yet." }, { status: 400 });

  const body = await req.json();
  const choice = body.winner as string | undefined;
  let winnerId: string | null = null;

  if (choice === "draw") {
    const isElim = match.winnerNextMatchId || match.bracket;
    if (isElim) return NextResponse.json({ error: "Elimination matches need a winner." }, { status: 400 });
  } else if (choice) {
    winnerId = choice;
  } else if (match.participants.length === 2) {
    const [a, b] = match.participants;
    if (a.score === b.score)
      return NextResponse.json({ error: "Scores are tied - pick a winner or mark a draw." }, { status: 400 });
    winnerId = a.score > b.score ? a.tournamentTeamId : b.tournamentTeamId;
  }

  await engine.completeMatch(matchId, winnerId);
  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug, { type: "match_completed", matchId });
  return NextResponse.json({ data: { ok: true } });
}
