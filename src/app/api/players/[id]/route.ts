import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deletePlayer, getPlayer, updatePlayer } from "@/lib/dal/players";
import { revalidatePath } from "next/cache";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const player = await getPlayer(id, admin.id);
  if (!player) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ data: player });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const body = await req.json();
  const { name, nickname, country, avatarUrl, bio } = body;
  if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
  const player = await updatePlayer(id, admin.id, {
    name,
    nickname: nickname ?? null,
    country: country ?? null,
    avatarUrl: avatarUrl ?? null,
    bio: bio ?? null,
  });
  if (!player) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidatePath("/admin/players");
  return NextResponse.json({ data: player });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const ok = await deletePlayer(id, admin.id);
  if (!ok) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidatePath("/admin/players");
  return NextResponse.json({ data: { deleted: true } });
}
