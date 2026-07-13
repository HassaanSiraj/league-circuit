import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createGame, listGames } from "@/lib/dal/games";
import { slugify } from "@/lib/slug";
import { isUniqueError } from "@/lib/form";
import { revalidatePath } from "next/cache";
import type { GameKind } from "@/generated/prisma/client";

export async function GET() {
  // Games are global - any admin can list them
  await requireAdmin();
  const games = await listGames();
  return NextResponse.json({ data: games });
}

export async function POST(req: NextRequest) {
  await requireAdmin();
  const body = await req.json();
  const { name, kind, teamSize, iconUrl, defaultPointsConfig } = body;
  if (!name || !kind) return NextResponse.json({ error: "Name and kind are required." }, { status: 400 });
  try {
    const game = await createGame({
      name,
      slug: slugify(name),
      kind: kind as GameKind,
      teamSize: teamSize ? Number(teamSize) : null,
      iconUrl: iconUrl ?? null,
      defaultPointsConfig:
        typeof defaultPointsConfig === "string" ? JSON.parse(defaultPointsConfig) : defaultPointsConfig,
    });
    revalidatePath("/admin/games");
    return NextResponse.json({ data: game }, { status: 201 });
  } catch (e) {
    if (isUniqueError(e)) return NextResponse.json({ error: "A game with that name already exists." }, { status: 409 });
    throw e;
  }
}
