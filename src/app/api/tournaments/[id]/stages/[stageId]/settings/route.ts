import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getStage, updateStageSettings } from "@/lib/dal/stages";
import { revalidateTournament } from "@/lib/revalidate";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string; stageId: string }> }) {
  const admin = await requireAdmin();
  const { stageId } = await params;
  // Fetch before update to get tournament.slug for revalidation
  const existingStage = await getStage(stageId, admin.id);
  if (!existingStage) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const body = await req.json();
  const settings: Record<string, number> = {};
  for (const key of ["bestOf", "groups", "qualify", "rounds", "lobbies"]) {
    if (key in body && body[key] !== "" && body[key] != null) settings[key] = Number(body[key]);
  }
  const stage = await updateStageSettings(stageId, admin.id, settings);
  if (!stage) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidateTournament(existingStage.tournamentId, existingStage.tournament.slug);
  return NextResponse.json({ data: stage });
}
