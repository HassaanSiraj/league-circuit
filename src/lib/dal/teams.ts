import "server-only";
import { prisma } from "@/lib/prisma";
import type { TeamRole } from "@/generated/prisma/client";

export async function listTeams(tenantId: string) {
  return prisma.team.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { members: true, registrations: true } } },
  });
}

export async function getTeam(id: string, tenantId: string) {
  const t = await prisma.team.findUnique({ where: { id } });
  if (!t || t.tenantId !== tenantId) return null;
  return t;
}

export async function getTeamFull(id: string, tenantId: string) {
  const t = await prisma.team.findUnique({
    where: { id },
    include: {
      members: { include: { player: true }, orderBy: { joinedAt: "asc" } },
      registrations: { include: { tournament: { include: { game: true } } } },
    },
  });
  if (!t || t.tenantId !== tenantId) return null;
  return t;
}

export async function createTeam(data: {
  name: string;
  tag?: string | null;
  country?: string | null;
  logoUrl?: string | null;
  tenantId: string;
  createdById: string;
}) {
  return prisma.team.create({ data });
}

export async function updateTeam(
  id: string,
  tenantId: string,
  data: { name: string; tag?: string | null; country?: string | null; logoUrl?: string | null },
) {
  const t = await prisma.team.findUnique({ where: { id } });
  if (!t || t.tenantId !== tenantId) return null;
  return prisma.team.update({ where: { id }, data });
}

export async function deleteTeam(id: string, tenantId: string) {
  const t = await prisma.team.findUnique({ where: { id } });
  if (!t || t.tenantId !== tenantId) return false;
  await prisma.team.delete({ where: { id } });
  return true;
}

export async function countTeams(tenantId: string) {
  return prisma.team.count({ where: { tenantId } });
}

export async function addMember(teamId: string, tenantId: string, playerId: string, role: TeamRole = "PLAYER") {
  const team = await prisma.team.findUnique({ where: { id: teamId } });
  if (!team || team.tenantId !== tenantId) return { error: "Not your team." };
  const player = await prisma.player.findUnique({ where: { id: playerId } });
  if (!player || player.tenantId !== tenantId) return { error: "Not your player." };
  return prisma.teamMember.create({ data: { teamId, playerId, role } });
}

export async function removeMember(memberId: string, tenantId: string) {
  const member = await prisma.teamMember.findUnique({ where: { id: memberId }, include: { team: true } });
  if (!member || member.team.tenantId !== tenantId) return false;
  await prisma.teamMember.delete({ where: { id: memberId } });
  return true;
}

export async function getAvailablePlayersForTeam(teamId: string, tenantId: string) {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: { members: { select: { playerId: true } } },
  });
  if (!team || team.tenantId !== tenantId) return null;
  return prisma.player.findMany({
    where: { tenantId, id: { notIn: team.members.map((m) => m.playerId) } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, nickname: true, country: true, avatarUrl: true },
  });
}

// For metadata generation only (no tenant check needed — just returns name)
export async function getTeamName(id: string) {
  const t = await prisma.team.findUnique({ where: { id }, select: { name: true } });
  return t?.name ?? null;
}
