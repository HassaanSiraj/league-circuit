import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getStage } from "@/lib/dal/stages";
import { generateNextSwissRound } from "@/lib/generate";
import { revalidateTournament } from "@/lib/revalidate";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string; stageId: string }> }) {
  const admin = await requireAdmin();
  const { stageId } = await params;
  const stage = await getStage(stageId, admin.id);
  if (!stage) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const result = await generateNextSwissRound(stageId);
  if ("error" in result) return NextResponse.json(result, { status: 400 });
  revalidateTournament(stage.tournamentId, stage.tournament.slug);
  return NextResponse.json({ data: result });
}
