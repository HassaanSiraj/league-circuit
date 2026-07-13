import "server-only";
import { prisma } from "@/lib/prisma";

export async function listPlayers(tenantId: string) {
  return prisma.player.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
    include: { memberships: { include: { team: true } } },
  });
}

export async function getPlayer(id: string, tenantId: string) {
  const p = await prisma.player.findUnique({ where: { id } });
  if (!p || p.tenantId !== tenantId) return null;
  return p;
}

export async function createPlayer(data: {
  name: string;
  nickname?: string | null;
  country?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  tenantId: string;
  createdById: string;
}) {
  return prisma.player.create({ data });
}

export async function updatePlayer(
  id: string,
  tenantId: string,
  data: {
    name: string;
    nickname?: string | null;
    country?: string | null;
    avatarUrl?: string | null;
    bio?: string | null;
  },
) {
  const p = await prisma.player.findUnique({ where: { id } });
  if (!p || p.tenantId !== tenantId) return null;
  return prisma.player.update({ where: { id }, data });
}

export async function deletePlayer(id: string, tenantId: string) {
  const p = await prisma.player.findUnique({ where: { id } });
  if (!p || p.tenantId !== tenantId) return false;
  await prisma.player.delete({ where: { id } });
  return true;
}

export async function countPlayers(tenantId: string) {
  return prisma.player.count({ where: { tenantId } });
}
