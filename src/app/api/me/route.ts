import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // Never return passwordHash
  const { passwordHash: _, ...safe } = admin;
  return NextResponse.json({ data: safe });
}
