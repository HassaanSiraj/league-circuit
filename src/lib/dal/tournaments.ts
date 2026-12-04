import "server-only";
import { prisma } from "@/lib/prisma";
import type { TournamentFormat, TournamentStatus, StageType } from "@/generated/prisma/client";

export async function listTournaments(tenantId: string) {
  return prisma.tournament.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
    include: { game: true, _count: { select: { teams: true } } },
  });
}

export async function getTournament(id: string, tenantId: string) {
  const t = await prisma.tournament.findUnique({ where: { id } });
  if (!t || t.tenantId !== tenantId) return null;
  return t;
}

export async function getTournamentFull(id: string, tenantId: string) {
  const t = await prisma.tournament.findUnique({
    where: { id },
    include: {
      game: true,
      teams: { include: { team: true }, orderBy: [{ seed: { sort: "asc", nulls: "last" } }, { id: "asc" }] },
      stages: {
        orderBy: { order: "asc" },
        include: {
          groups: { include: { teams: true } },
          matches: {
            orderBy: [{ round: "asc" }, { position: "asc" }],
            include: { participants: { include: { team: { include: { team: true } } } } },
          },
        },
      },
    },
  });
  if (!t || t.tenantId !== tenantId) return null;
  return t;
}

export async function getTournamentBySlug(slug: string) {
  return prisma.tournament.findUnique({
    where: { slug },
    include: {
      game: true,
      _count: { select: { teams: true } },
      teams: {
        take: 15,
        select: { team: { select: { name: true, tag: true } } },
      },
    },
  });
}

export async function getTournamentBySlugFull(slug: string) {
  return prisma.tournament.findUnique({
    where: { slug },
    include: {
      teams: {
        orderBy: [{ seed: { sort: "asc", nulls: "last" } }, { id: "asc" }],
        include: { team: { include: { members: { include: { player: true } } } } },
      },
      stages: {
        orderBy: { order: "asc" },
        include: {
          groups: { include: { teams: true } },
          matches: {
            orderBy: [{ round: "asc" }, { position: "asc" }],
            include: { participants: { include: { team: { include: { team: true } } } } },
          },
        },
      },
    },
  });
}

export async function createTournament(data: {
  name: string;
  slug: string;
  gameId: string;
  format: TournamentFormat;
  description?: string | null;
  prizePool?: string | null;
  rules?: string | null;
  bannerUrl?: string | null;
  startAt?: Date | null;
  maxTeams?: number | null;
  teamSize?: number | null;
  pointsConfig?: object;
  tenantId: string;
  createdById: string;
  stages: { name: string; type: StageType; order: number; settings?: object }[];
}) {
  const { stages, ...rest } = data;
  return prisma.tournament.create({
    data: { ...rest, status: "REGISTRATION", stages: { create: stages } },
  });
}

export async function updateTournament(
  id: string,
  tenantId: string,
  data: Partial<{
    name: string;
    description: string | null;
    prizePool: string | null;
    rules: string | null;
    bannerUrl: string | null;
    startAt: Date | null;
    maxTeams: number | null;
    pointsConfig: object;
  }>,
) {
  const t = await prisma.tournament.findUnique({ where: { id } });
  if (!t || t.tenantId !== tenantId) return null;
  return prisma.tournament.update({ where: { id }, data });
}

export async function setTournamentStatus(id: string, tenantId: string, status: TournamentStatus) {
  const t = await prisma.tournament.findUnique({ where: { id } });
  if (!t || t.tenantId !== tenantId) return null;
  return prisma.tournament.update({ where: { id }, data: { status } });
}

export async function deleteTournament(id: string, tenantId: string) {
  const t = await prisma.tournament.findUnique({ where: { id } });
  if (!t || t.tenantId !== tenantId) return false;
  await prisma.tournament.delete({ where: { id } });
  return true;
}

export async function countTournaments(tenantId: string) {
  return prisma.tournament.count({ where: { tenantId } });
}

export async function getRecentTournaments(tenantId: string, take = 5) {
  return prisma.tournament.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
    take,
    include: { game: true, _count: { select: { teams: true } } },
  });
}

// Tournament teams
export async function registerTeam(tournamentId: string, teamId: string, tenantId: string) {
  const t = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    include: { _count: { select: { teams: true } } },
  });
  if (!t || t.tenantId !== tenantId) return { error: "Not your tournament." };
  if (t.maxTeams && t._count.teams >= t.maxTeams) return { error: "Tournament is full." };

  const team = await prisma.team.findUnique({ where: { id: teamId } });
  if (!team || team.tenantId !== tenantId) return { error: "Not your team." };

  const count = await prisma.tournamentTeam.count({ where: { tournamentId } });
  try {
    await prisma.tournamentTeam.create({ data: { tournamentId, teamId, seed: count + 1 } });
    return { ok: true, slug: t.slug };
  } catch {
    return { error: "Team is already registered." };
  }
}

export async function unregisterTeam(tournamentTeamId: string, tenantId: string) {
  const tt = await prisma.tournamentTeam.findUnique({
    where: { id: tournamentTeamId },
    include: { tournament: true },
  });
  if (!tt || tt.tournament.tenantId !== tenantId) return null;
  return prisma.tournamentTeam.delete({ where: { id: tournamentTeamId }, include: { tournament: true } });
}

export async function setSeed(tournamentTeamId: string, tenantId: string, seed: number) {
  const tt = await prisma.tournamentTeam.findUnique({
    where: { id: tournamentTeamId },
    include: { tournament: true },
  });
  if (!tt || tt.tournament.tenantId !== tenantId) return null;
  return prisma.tournamentTeam.update({
    where: { id: tournamentTeamId },
    data: { seed: seed || null },
    include: { tournament: true },
  });
}

export async function getAvailableTeams(tournamentId: string, tenantId: string) {
  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    include: { teams: { select: { teamId: true } } },
  });
  if (!tournament || tournament.tenantId !== tenantId) return null;
  const registeredTeamIds = tournament.teams.map((t) => t.teamId);
  return prisma.team.findMany({
    where: { tenantId, id: { notIn: registeredTeamIds } },
    orderBy: { name: "asc" },
  });
}

// Analytics queries for the public tournament page
export async function getTournamentPlayerMatchStats(lobbyMatchIds: string[]) {
  return prisma.playerMatchStat.findMany({
    where: { matchId: { in: lobbyMatchIds } },
    include: { player: true },
  });
}

export async function getTournamentStatTotals(tournamentId: string) {
  return prisma.playerMatchStat.groupBy({
    by: ["playerId"],
    where: { match: { stage: { tournamentId } } },
    _sum: { kills: true, score: true },
  });
}

export async function getPlayersByIds(playerIds: string[]) {
  return prisma.player.findMany({ where: { id: { in: playerIds } } });
}

// Sitemap: global query (all public tournaments, no tenant filter)
export async function getTournamentsForSitemap() {
  return prisma.tournament.findMany({
    where: { status: { not: "DRAFT" } },
    select: {
      slug: true,
      updatedAt: true,
      stages: {
        select: {
          matches: {
            select: {
              id: true,
              scheduledAt: true,
              startedAt: true,
              completedAt: true,
            },
          },
        },
      },
    },
  });
}
