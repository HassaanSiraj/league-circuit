import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteTournament, getTournamentFull, setTournamentStatus, updateTournament } from "@/lib/dal/tournaments";
import { revalidatePath } from "next/cache";
import { revalidateTournament } from "@/lib/revalidate";
import type { TournamentStatus } from "@/generated/prisma/client";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const tournament = await getTournamentFull(id, admin.id);
  if (!tournament) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ data: tournament });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const body = await req.json();

  // Allow status-only updates
  if (body.status) {
    const t = await setTournamentStatus(id, admin.id, body.status as TournamentStatus);
    if (!t) return NextResponse.json({ error: "Not found." }, { status: 404 });
    revalidateTournament(id, t.slug);
    return NextResponse.json({ data: t });
  }

  let pointsConfig = body.pointsConfig;
  if (typeof pointsConfig === "string") {
    try {
      pointsConfig = JSON.parse(pointsConfig);
    } catch {
      return NextResponse.json({ error: "pointsConfig must be valid JSON." }, { status: 400 });
    }
  }

  const t = await updateTournament(id, admin.id, {
    name: body.name,
    description: body.description ?? null,
    prizePool: body.prizePool ?? null,
    rules: body.rules ?? null,
    bannerUrl: body.bannerUrl ?? null,
    startAt: body.startAt ? new Date(body.startAt) : null,
    maxTeams: body.maxTeams ? Number(body.maxTeams) : null,
    pointsConfig,
  });
  if (!t) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidateTournament(id, t.slug);
  return NextResponse.json({ data: t });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const ok = await deleteTournament(id, admin.id);
  if (!ok) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidatePath("/admin/tournaments");
  return NextResponse.json({ data: { deleted: true } });
}
