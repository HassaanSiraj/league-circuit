import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getStage } from "@/lib/dal/stages";
import { generateKnockoutFromGroups } from "@/lib/generate";
import { revalidateTournament } from "@/lib/revalidate";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string; stageId: string }> }) {
  const admin = await requireAdmin();
  const { stageId } = await params;
  const body = await req.json();
  const { knockoutStageId } = body;
  if (!knockoutStageId) return NextResponse.json({ error: "knockoutStageId is required." }, { status: 400 });

  const groupStage = await getStage(stageId, admin.id);
  const knockoutStage = await getStage(knockoutStageId, admin.id);
  if (!groupStage || !knockoutStage || groupStage.tournamentId !== knockoutStage.tournamentId) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const result = await generateKnockoutFromGroups(stageId, knockoutStageId);
  if ("error" in result) return NextResponse.json(result, { status: 400 });
  revalidateTournament(knockoutStage.tournamentId, knockoutStage.tournament.slug);
  return NextResponse.json({ data: result });
}
