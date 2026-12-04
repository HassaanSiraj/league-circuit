import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createTeam, listTeams } from "@/lib/dal/teams";
import { revalidatePath } from "next/cache";

export async function GET() {
  const admin = await requireAdmin();
  const teams = await listTeams(admin.id);
  return NextResponse.json({ data: teams });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  const body = await req.json();
  const { name, tag, country, logoUrl } = body;
  if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
  const team = await createTeam({
    name,
    tag: tag?.toUpperCase() ?? null,
    country: country ?? null,
    logoUrl: logoUrl ?? null,
    tenantId: admin.id,
    createdById: admin.id,
  });
  revalidatePath("/admin/teams");
  return NextResponse.json({ data: team }, { status: 201 });
}
