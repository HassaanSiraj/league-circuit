"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { opt, s, type ActionState } from "@/lib/form";

export async function savePlayer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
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
  if (id) await prisma.player.update({ where: { id }, data });
  else await prisma.player.create({ data });
  revalidatePath("/admin/players");
  return { ok: true };
}

export async function deletePlayer(id: string) {
  await requireAdmin();
  await prisma.player.delete({ where: { id } });
  revalidatePath("/admin/players");
}
