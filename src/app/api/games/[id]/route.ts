import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteGame, getGame, updateGame } from "@/lib/dal/games";
import { revalidatePath } from "next/cache";
import type { GameKind } from "@/generated/prisma/client";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const game = await getGame(id);
  if (!game) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ data: game });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const body = await req.json();
  const { name, kind, teamSize, iconUrl, defaultPointsConfig } = body;
  const game = await updateGame(id, {
    name,
    kind: kind as GameKind | undefined,
    teamSize: teamSize != null ? Number(teamSize) : undefined,
    iconUrl: iconUrl ?? null,
    defaultPointsConfig:
      typeof defaultPointsConfig === "string" ? JSON.parse(defaultPointsConfig) : defaultPointsConfig,
  });
  revalidatePath("/admin/games");
  return NextResponse.json({ data: game });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  await deleteGame(id);
  revalidatePath("/admin/games");
  return NextResponse.json({ data: { deleted: true } });
}
