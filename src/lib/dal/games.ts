import "server-only";
import { prisma } from "@/lib/prisma";
import type { GameKind } from "@/generated/prisma/client";

// Games are global (not tenant-scoped) - any admin can use any game
export async function listGames() {
  return prisma.game.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { tournaments: true } } },
  });
}

export async function getGame(id: string) {
  return prisma.game.findUnique({ where: { id } });
}

export async function getGameBySlug(slug: string) {
  return prisma.game.findUnique({ where: { slug } });
}

export async function createGame(data: {
  name: string;
  slug: string;
  kind: GameKind;
  teamSize?: number | null;
  iconUrl?: string | null;
  defaultPointsConfig?: object;
}) {
  return prisma.game.create({ data });
}

export async function updateGame(
  id: string,
  data: {
    name?: string;
    kind?: GameKind;
    teamSize?: number | null;
    iconUrl?: string | null;
    defaultPointsConfig?: object;
  },
) {
  return prisma.game.update({ where: { id }, data });
}

export async function deleteGame(id: string) {
  await prisma.game.delete({ where: { id } });
  return true;
}

export async function countGames() {
  return prisma.game.count();
}
