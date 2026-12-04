import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getMatch, updateMatchDetails } from "@/lib/dal/matches";
import { revalidateTournament } from "@/lib/revalidate";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string; matchId: string }> }) {
  const admin = await requireAdmin();
  const { matchId } = await params;
  // Fetch match first to verify ownership and get tournament info for revalidation
  const existing = await getMatch(matchId, admin.id);
  if (!existing) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const body = await req.json();
  const { roomId, roomPassword, ...rest } = body;
  const match = await updateMatchDetails(matchId, admin.id, {
    name: rest.name ?? null,
    scheduledAt: rest.scheduledAt ? new Date(rest.scheduledAt) : null,
    venue: rest.venue ?? null,
    bestOf: rest.bestOf ? Number(rest.bestOf) : undefined,
    lobbyInfo: roomId || roomPassword ? { roomId, roomPassword } : undefined,
    notes: rest.notes ?? null,
  });
  if (!match) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidateTournament(existing.stage.tournamentId, existing.stage.tournament.slug);
  return NextResponse.json({ data: match });
}
