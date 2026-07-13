"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { opt, s, type ActionState } from "@/lib/form";
import {
  createPlayer as dalCreate,
  updatePlayer as dalUpdate,
  deletePlayer as dalDelete,
  getPlayer,
} from "@/lib/dal/players";

export async function savePlayer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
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
    const player = await getPlayer(id, admin.id);
    if (!player) return { error: "Not your player." };
    await dalUpdate(id, admin.id, data);
  } else {
    await dalCreate({ ...data, tenantId: admin.id, createdById: admin.id });
  }
  revalidatePath("/admin/players");
  return { ok: true };
}

export async function deletePlayer(id: string) {
  const admin = await requireAdmin();
  await dalDelete(id, admin.id);
  revalidatePath("/admin/players");
}
