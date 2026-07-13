import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { removeMember } from "@/lib/dal/teams";
import { revalidatePath } from "next/cache";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string; memberId: string }> }) {
  const admin = await requireAdmin();
  const { id: teamId, memberId } = await params;
  const ok = await removeMember(memberId, admin.id);
  if (!ok) return NextResponse.json({ error: "Not found." }, { status: 404 });
  revalidatePath(`/admin/teams/${teamId}`);
  return NextResponse.json({ data: { deleted: true } });
}
