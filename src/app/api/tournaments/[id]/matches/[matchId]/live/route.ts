import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getMatch, updateMatchStatus } from "@/lib/dal/matches";
import { revalidateTournament } from "@/lib/revalidate";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string; matchId: string }> }) {
  const admin = await requireAdmin();
  const { matchId } = await params;
  const match = await getMatch(matchId, admin.id);
  if (!match) return NextResponse.json({ error: "Not your tournament." }, { status: 403 });
  await updateMatchStatus(matchId, "LIVE", new Date());
  revalidateTournament(match.stage.tournamentId, match.stage.tournament.slug, { type: "match_live", matchId });
  return NextResponse.json({ data: { ok: true } });
}
