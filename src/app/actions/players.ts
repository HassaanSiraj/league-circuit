"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ownsPlayer, requireAdmin } from "@/lib/auth";
import { opt, s, type ActionState } from "@/lib/form";

export async function savePlayer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = opt(formData, "id");
  const name = s(formData, "name");
  if (!name) return { error: "Name is required." };

  const data = {
    name,
    nickname: opt(formData, "nickname"),
    country: opt(formData, "country"),
    avatarUrl: opt(formData, "avatarUrl"),
    bio: opt(formData, "bio"),
  };
  if (id) {
    if (!(await ownsPlayer(id))) return { error: "Not your player." };
    await prisma.player.update({ where: { id }, data });
  } else {
    const admin = await requireAdmin();
    await prisma.player.create({ data: { ...data, createdById: admin.id } });
  }
  revalidatePath("/admin/players");
  return { ok: true };
}

export async function deletePlayer(id: string) {
  if (!(await ownsPlayer(id))) return;
  await prisma.player.delete({ where: { id } });
  revalidatePath("/admin/players");
}
