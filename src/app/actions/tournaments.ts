"use server";

import { revalidatePath } from "next/cache";
import { revalidateTournament as revalidate } from "@/lib/revalidate";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { uniqueSlug } from "@/lib/slug";
import { DEFAULT_BR_POINTS, DEFAULT_H2H_POINTS } from "@/lib/formats";
import { num, opt, s, type ActionState } from "@/lib/form";
import type { TournamentFormat, TournamentStatus, Visibility } from "@/generated/prisma/client";

// default stage layout per format — admins can regenerate matches any time
function defaultStages(format: TournamentFormat) {
  switch (format) {
    case "SINGLE_ELIMINATION":
      return [{ name: "Playoffs", type: "SINGLE_ELIMINATION" as const, order: 1 }];
    case "DOUBLE_ELIMINATION":
      return [{ name: "Playoffs", type: "DOUBLE_ELIMINATION" as const, order: 1 }];
    case "ROUND_ROBIN":
      return [{ name: "League", type: "ROUND_ROBIN" as const, order: 1 }];
    case "SWISS":
      return [{ name: "Swiss Rounds", type: "SWISS" as const, order: 1, settings: { rounds: 5 } }];
    case "GROUPS_KNOCKOUT":
      return [
        { name: "Group Stage", type: "GROUP" as const, order: 1, settings: { groups: 2, qualify: 2 } },
        { name: "Playoffs", type: "SINGLE_ELIMINATION" as const, order: 2 },
      ];
    case "POINTS_RACE":
      return [{ name: "Leaderboard", type: "LEADERBOARD" as const, order: 1, settings: { lobbies: 4 } }];
  }
}

export async function createTournament(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const name = s(formData, "name");
  const gameId = s(formData, "gameId");
  if (!name || !gameId) return { error: "Name and game are required." };
  const format = s(formData, "format") as TournamentFormat;
  const visibility = (s(formData, "visibility") || "PUBLIC") as Visibility;
  const password = s(formData, "password");
  if (visibility === "PRIVATE" && !password) return { error: "Private tournaments need a viewer password." };

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) return { error: "Unknown game." };

  const slug = await uniqueSlug(name, async (sl) => !!(await prisma.tournament.findUnique({ where: { slug: sl } })));
  const pointsConfig =
    game.kind === "BATTLE_ROYALE" ? ((game.defaultPointsConfig as object) ?? DEFAULT_BR_POINTS) : DEFAULT_H2H_POINTS;

  const tournament = await prisma.tournament.create({
    data: {
      name,
      slug,
      gameId,
      format,
      visibility,
      passwordHash: visibility === "PRIVATE" ? hashPassword(password) : null,
      description: opt(formData, "description"),
      prizePool: opt(formData, "prizePool"),
      rules: opt(formData, "rules"),
      bannerUrl: opt(formData, "bannerUrl"),
      startAt: opt(formData, "startAt") ? new Date(s(formData, "startAt")) : null,
      maxTeams: num(formData, "maxTeams"),
      teamSize: num(formData, "teamSize"),
      pointsConfig,
      status: "REGISTRATION",
      createdById: admin.id,
      stages: { create: defaultStages(format) },
    },
  });
  redirect(`/admin/tournaments/${tournament.id}`);
}

export async function updateTournament(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const t = await prisma.tournament.findUnique({ where: { id } });
  if (!t) return { error: "Not found." };

  const visibility = (s(formData, "visibility") || t.visibility) as Visibility;
  const password = s(formData, "password");
  if (visibility === "PRIVATE" && !password && !t.passwordHash)
    return { error: "Private tournaments need a viewer password." };

  let pointsConfig = t.pointsConfig ?? undefined;
  const rawPoints = s(formData, "pointsConfig");
  if (rawPoints) {
    try {
      pointsConfig = JSON.parse(rawPoints);
    } catch {
      return { error: "Points config must be valid JSON." };
    }
  }

  await prisma.tournament.update({
    where: { id },
    data: {
      name: s(formData, "name") || t.name,
      description: opt(formData, "description"),
      prizePool: opt(formData, "prizePool"),
      rules: opt(formData, "rules"),
      bannerUrl: opt(formData, "bannerUrl") ?? t.bannerUrl,
      startAt: opt(formData, "startAt") ? new Date(s(formData, "startAt")) : t.startAt,
      maxTeams: num(formData, "maxTeams"),
      visibility,
      passwordHash: visibility === "PUBLIC" ? null : password ? hashPassword(password) : t.passwordHash,
      pointsConfig,
    },
  });
  revalidate(id, t.slug);
  return { ok: true };
}

export async function setTournamentStatus(id: string, status: TournamentStatus) {
  await requireAdmin();
  const t = await prisma.tournament.update({ where: { id }, data: { status } });
  revalidate(id, t.slug);
}

export async function deleteTournament(id: string) {
  await requireAdmin();
  await prisma.tournament.delete({ where: { id } });
  revalidatePath("/admin/tournaments");
  redirect("/admin/tournaments");
}

export async function registerTeam(tournamentId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const teamId = s(formData, "teamId");
  if (!teamId) return { error: "Pick a team." };
  const t = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    include: { _count: { select: { teams: true } } },
  });
  if (!t) return { error: "Not found." };
  if (t.maxTeams && t._count.teams >= t.maxTeams) return { error: "Tournament is full." };

  const count = await prisma.tournamentTeam.count({ where: { tournamentId } });
  try {
    await prisma.tournamentTeam.create({ data: { tournamentId, teamId, seed: count + 1 } });
  } catch {
    return { error: "Team is already registered." };
  }
  revalidate(tournamentId, t.slug);
  return { ok: true };
}

export async function unregisterTeam(tournamentTeamId: string) {
  await requireAdmin();
  const tt = await prisma.tournamentTeam.delete({ where: { id: tournamentTeamId }, include: { tournament: true } });
  revalidate(tt.tournamentId, tt.tournament.slug);
}

export async function setSeed(tournamentTeamId: string, seed: number) {
  await requireAdmin();
  const tt = await prisma.tournamentTeam.update({
    where: { id: tournamentTeamId },
    data: { seed: seed || null },
    include: { tournament: true },
  });
  revalidate(tt.tournamentId, tt.tournament.slug);
}
