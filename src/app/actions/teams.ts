"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { isUniqueError, opt, s, type ActionState } from "@/lib/form";
import type { TeamRole } from "@/generated/prisma/client";

export async function saveTeam(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = opt(formData, "id");
  const name = s(formData, "name");
  if (!name) return { error: "Name is required." };

  const data = {
    name,
    tag: opt(formData, "tag")?.toUpperCase() ?? null,
    country: opt(formData, "country"),
    logoUrl: opt(formData, "logoUrl"),
  };
  if (id) await prisma.team.update({ where: { id }, data });
  else await prisma.team.create({ data });
  revalidatePath("/admin/teams");
  return { ok: true };
}

export async function deleteTeam(id: string) {
  await requireAdmin();
  await prisma.team.delete({ where: { id } });
  revalidatePath("/admin/teams");
}

export async function addMember(teamId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  let playerId = s(formData, "playerId");
  // free text instead of a picked suggestion -> create the player on the fly
  if (!playerId) {
    const name = s(formData, "newPlayerName");
    if (!name) return { error: "Pick a player or type a name." };
    playerId = (await prisma.player.create({ data: { name } })).id;
  }
  try {
    await prisma.teamMember.create({
      data: { teamId, playerId, role: (s(formData, "role") || "PLAYER") as TeamRole },
    });
  } catch (e) {
    if (isUniqueError(e)) return { error: "Player is already on this team." };
    throw e;
  }
  revalidatePath(`/admin/teams/${teamId}`);
  return { ok: true };
}

export async function removeMember(memberId: string, teamId: string) {
  await requireAdmin();
  await prisma.teamMember.delete({ where: { id: memberId } });
  revalidatePath(`/admin/teams/${teamId}`);
}
