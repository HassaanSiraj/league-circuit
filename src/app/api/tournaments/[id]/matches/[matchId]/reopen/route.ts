import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getMatch } from "@/lib/dal/matches";
import * as engine from "@/lib/match-engine";
import { revalidateTournament } from "@/lib/revalidate";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string; matchId: string }> }) {
  const admin = await requireAdmin();
  const { matchId } = await params;
  const match = await getMatch(matchId, admin.id);
  if (!match) return NextResponse.json({ error: "Not your tournament." }, { status: 403 });
  await engine.reopenMatch(matchId);
  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug, { type: "match_reopened", matchId });
  return NextResponse.json({ data: { ok: true } });
}
