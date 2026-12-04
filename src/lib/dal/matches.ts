import "server-only";
import { prisma } from "@/lib/prisma";

export async function getMatch(id: string, tenantId: string) {
  const match = await prisma.match.findUnique({
    where: { id },
    include: { participants: true, stage: { include: { tournament: true } } },
  });
  if (!match || match.stage.tournament.tenantId !== tenantId) return null;
  return match;
}

export async function getMatchFull(id: string, tenantId: string) {
  const match = await prisma.match.findUnique({
    where: { id },
    include: {
      stage: { include: { tournament: { include: { game: true } } } },
      participants: {
        orderBy: { slot: "asc" },
        include: { team: { include: { team: { include: { members: { include: { player: true } } } } } } },
      },
      playerStats: { where: { gameNumber: 0 }, include: { player: true } },
    },
  });
  if (!match || match.stage.tournament.tenantId !== tenantId) return null;
  return match;
}

export async function updateMatchParticipantScore(
  participantId: string,
  data: { score?: number; placement?: number | null },
) {
  return prisma.matchParticipant.update({ where: { id: participantId }, data });
}

export async function upsertPlayerMatchStat(matchId: string, playerId: string, stats: Record<string, number>) {
  return prisma.playerMatchStat.upsert({
    where: { matchId_playerId_gameNumber: { matchId, playerId, gameNumber: 0 } },
    update: stats,
    create: { matchId, playerId, gameNumber: 0, ...stats },
  });
}

export async function updateMatchStatus(matchId: string, status: string, startedAt?: Date | null) {
  return prisma.match.update({
    where: { id: matchId },
    data: { status: status as never, ...(startedAt !== undefined ? { startedAt } : {}) },
  });
}

export async function updateMatchDetails(
  matchId: string,
  tenantId: string,
  data: {
    name?: string | null;
    scheduledAt?: Date | null;
    venue?: string | null;
    bestOf?: number;
    lobbyInfo?: object;
    notes?: string | null;
  },
) {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: { stage: { include: { tournament: true } } },
  });
  if (!match || match.stage.tournament.tenantId !== tenantId) return null;
  return prisma.match.update({
    where: { id: matchId },
    data,
    include: { stage: { include: { tournament: true } } },
  });
}

// Public match pages (no auth required - tournament slug verified by caller)
export async function getPublicMatchMeta(id: string) {
  return prisma.match.findUnique({
    where: { id },
    select: {
      name: true,
      round: true,
      position: true,
      status: true,
      stage: {
        select: {
          name: true,
          tournament: {
            select: {
              slug: true,
              name: true,
              bannerUrl: true,
              game: { select: { name: true } },
            },
          },
        },
      },
      participants: {
        select: {
          team: {
            select: {
              team: {
                select: {
                  name: true,
                  tag: true,
                },
              },
            },
          },
        },
      },
    },
  });
}

export async function getPublicMatchFull(id: string) {
  return prisma.match.findUnique({
    where: { id },
    include: {
      stage: { include: { tournament: true } },
      participants: {
        orderBy: [{ placement: "asc" }, { slot: "asc" }],
        include: { team: { include: { team: true } } },
      },
      playerStats: { where: { gameNumber: 0 }, include: { player: true } },
    },
  });
}
