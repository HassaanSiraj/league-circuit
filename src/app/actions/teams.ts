"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { isUniqueError, opt, s, type ActionState } from "@/lib/form";
import type { TeamRole } from "@/generated/prisma/client";
import {
  createTeam as dalCreate,
  updateTeam as dalUpdate,
  deleteTeam as dalDelete,
  addMember as dalAddMember,
  removeMember as dalRemoveMember,
  getTeam,
} from "@/lib/dal/teams";
import { createPlayer as dalCreatePlayer, getPlayer } from "@/lib/dal/players";

export async function saveTeam(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const id = opt(formData, "id");
  const name = s(formData, "name");
  if (!name) return { error: "Name is required." };

  const data = {
    name,
    tag: opt(formData, "tag")?.toUpperCase() ?? null,
    country: opt(formData, "country"),
    logoUrl: opt(formData, "logoUrl"),
  };

  if (id) {
    const team = await getTeam(id, admin.id);
    if (!team) return { error: "Not your team." };
    await dalUpdate(id, admin.id, data);
  } else {
    await dalCreate({ ...data, tenantId: admin.id, createdById: admin.id });
  }
  revalidatePath("/admin/teams");
  return { ok: true };
}

export async function deleteTeam(id: string) {
  const admin = await requireAdmin();
  await dalDelete(id, admin.id);
  revalidatePath("/admin/teams");
}

export async function addMember(teamId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const team = await getTeam(teamId, admin.id);
  if (!team) return { error: "Not your team." };

  let playerId = s(formData, "playerId");
  // free text instead of a picked suggestion -> create the player on the fly
  if (!playerId) {
    const name = s(formData, "newPlayerName");
    if (!name) return { error: "Pick a player or type a name." };
    const player = await dalCreatePlayer({ name, tenantId: admin.id, createdById: admin.id });
    playerId = player.id;
  } else {
    const player = await getPlayer(playerId, admin.id);
    if (!player) return { error: "Not your player." };
  }

  try {
    const result = await dalAddMember(teamId, admin.id, playerId, (s(formData, "role") || "PLAYER") as TeamRole);
    if ("error" in result) return result;
  } catch (e) {
    if (isUniqueError(e)) return { error: "Player is already on this team." };
    throw e;
  }
  revalidatePath(`/admin/teams/${teamId}`);
  return { ok: true };
}

export async function removeMember(memberId: string, teamId: string) {
  const admin = await requireAdmin();
  await dalRemoveMember(memberId, admin.id);
  revalidatePath(`/admin/teams/${teamId}`);
}
