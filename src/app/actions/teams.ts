"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ownsPlayer, ownsTeam, requireAdmin } from "@/lib/auth";
import { isUniqueError, opt, s, type ActionState } from "@/lib/form";
import type { TeamRole } from "@/generated/prisma/client";

export async function saveTeam(_prev: ActionState, formData: FormData): Promise<ActionState> {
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
    if (!(await ownsTeam(id))) return { error: "Not your team." };
    await prisma.team.update({ where: { id }, data });
  } else {
    const admin = await requireAdmin();
    await prisma.team.create({ data: { ...data, createdById: admin.id } });
  }
  revalidatePath("/admin/teams");
  return { ok: true };
}

export async function deleteTeam(id: string) {
  if (!(await ownsTeam(id))) return;
  await prisma.team.delete({ where: { id } });
  revalidatePath("/admin/teams");
}

export async function addMember(teamId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const owned = await ownsTeam(teamId);
  if (!owned) return { error: "Not your team." };
  let playerId = s(formData, "playerId");
  // free text instead of a picked suggestion -> create the player on the fly
  if (!playerId) {
    const name = s(formData, "newPlayerName");
    if (!name) return { error: "Pick a player or type a name." };
    playerId = (await prisma.player.create({ data: { name, createdById: owned.admin.id } })).id;
  } else if (!(await ownsPlayer(playerId))) {
    return { error: "Not your player." };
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
  const admin = await requireAdmin();
  const member = await prisma.teamMember.findUnique({ where: { id: memberId }, include: { team: true } });
  if (!member || member.team.createdById !== admin.id) return;
  await prisma.teamMember.delete({ where: { id: memberId } });
  revalidatePath(`/admin/teams/${teamId}`);
}
