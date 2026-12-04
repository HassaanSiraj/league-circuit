import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { addMember } from "@/lib/dal/teams";
import { createPlayer } from "@/lib/dal/players";
import { isUniqueError } from "@/lib/form";
import { revalidatePath } from "next/cache";
import type { TeamRole } from "@/generated/prisma/client";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id: teamId } = await params;
  const body = await req.json();
  let { playerId } = body;

  if (!playerId && body.newPlayerName) {
    const player = await createPlayer({
      name: body.newPlayerName,
      tenantId: admin.id,
      createdById: admin.id,
    });
    playerId = player.id;
  } else if (!playerId) {
    return NextResponse.json({ error: "Pick a player or provide newPlayerName." }, { status: 400 });
  }

  try {
    const member = await addMember(teamId, admin.id, playerId, (body.role || "PLAYER") as TeamRole);
    if ("error" in member) return NextResponse.json(member, { status: 400 });
    revalidatePath(`/admin/teams/${teamId}`);
    return NextResponse.json({ data: member }, { status: 201 });
  } catch (e) {
    if (isUniqueError(e)) return NextResponse.json({ error: "Player is already on this team." }, { status: 409 });
    throw e;
  }
}
