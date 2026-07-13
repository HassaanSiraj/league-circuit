import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { clearStageMatches } from "@/lib/dal/stages";
import { revalidateTournament } from "@/lib/revalidate";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string; stageId: string }> }) {
  const admin = await requireAdmin();
  const { stageId } = await params;
  const result = await clearStageMatches(stageId, admin.id);
  if (!result) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidateTournament(result.tournamentId, result.slug);
  return NextResponse.json({ data: { cleared: true } });
}
