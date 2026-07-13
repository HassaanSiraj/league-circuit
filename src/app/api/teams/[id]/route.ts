import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteTeam, getTeamFull, updateTeam } from "@/lib/dal/teams";
import { revalidatePath } from "next/cache";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const team = await getTeamFull(id, admin.id);
  if (!team) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ data: team });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const body = await req.json();
  const { name, tag, country, logoUrl } = body;
  if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
  const team = await updateTeam(id, admin.id, {
    name,
    tag: tag?.toUpperCase() ?? null,
    country: country ?? null,
    logoUrl: logoUrl ?? null,
  });
  if (!team) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidatePath("/admin/teams");
  return NextResponse.json({ data: team });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const ok = await deleteTeam(id, admin.id);
  if (!ok) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidatePath("/admin/teams");
  return NextResponse.json({ data: { deleted: true } });
}
