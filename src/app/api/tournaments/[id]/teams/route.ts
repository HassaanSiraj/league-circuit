import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAvailableTeams, registerTeam } from "@/lib/dal/tournaments";
import { revalidateTournament } from "@/lib/revalidate";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const teams = await getAvailableTeams(id, admin.id);
  if (!teams) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ data: teams });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const body = await req.json();
  const { teamId } = body;
  if (!teamId) return NextResponse.json({ error: "teamId is required." }, { status: 400 });

  const result = await registerTeam(id, teamId, admin.id);
  if ("error" in result) return NextResponse.json(result, { status: 400 });

  // slug is returned by registerTeam DAL function
  revalidateTournament(id, result.slug);
  return NextResponse.json({ data: result }, { status: 201 });
}
