import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { setSeed, unregisterTeam } from "@/lib/dal/tournaments";
import { revalidateTournament } from "@/lib/revalidate";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string; ttId: string }> }) {
  const admin = await requireAdmin();
  const { ttId } = await params;
  const body = await req.json();
  const tt = await setSeed(ttId, admin.id, Number(body.seed ?? 0));
  if (!tt) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidateTournament(tt.tournamentId, tt.tournament.slug);
  return NextResponse.json({ data: tt });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string; ttId: string }> }) {
  const admin = await requireAdmin();
  const { ttId } = await params;
  const tt = await unregisterTeam(ttId, admin.id);
  if (!tt) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidateTournament(tt.tournamentId, tt.tournament.slug);
  return NextResponse.json({ data: { deleted: true } });
}
