import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createPlayer, listPlayers } from "@/lib/dal/players";
import { revalidatePath } from "next/cache";

export async function GET() {
  const admin = await requireAdmin();
  const players = await listPlayers(admin.id);
  return NextResponse.json({ data: players });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  const body = await req.json();
  const { name, nickname, country, avatarUrl, bio } = body;
  if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
  const player = await createPlayer({
    name,
    nickname: nickname ?? null,
    country: country ?? null,
    avatarUrl: avatarUrl ?? null,
    bio: bio ?? null,
    tenantId: admin.id,
    createdById: admin.id,
  });
  revalidatePath("/admin/players");
  return NextResponse.json({ data: player }, { status: 201 });
}
