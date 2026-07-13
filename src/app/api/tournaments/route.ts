import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createTournament, listTournaments } from "@/lib/dal/tournaments";
import { getGame } from "@/lib/dal/games";
import { randomUUID } from "node:crypto";
import { DEFAULT_BR_POINTS, DEFAULT_H2H_POINTS } from "@/lib/formats";
import type { TournamentFormat } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";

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

export async function GET() {
  const admin = await requireAdmin();
  const tournaments = await listTournaments(admin.id);
  return NextResponse.json({ data: tournaments });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  const body = await req.json();
  const { name, gameId, format, description, prizePool, rules, bannerUrl, startAt, maxTeams, teamSize } = body;

  if (!name || !gameId || !format) {
    return NextResponse.json({ error: "name, gameId, and format are required." }, { status: 400 });
  }

  const game = await getGame(gameId);
  if (!game) return NextResponse.json({ error: "Unknown game." }, { status: 404 });

  const slug = randomUUID();
  const pointsConfig =
    game.kind === "BATTLE_ROYALE" ? ((game.defaultPointsConfig as object) ?? DEFAULT_BR_POINTS) : DEFAULT_H2H_POINTS;

  const tournament = await createTournament({
    name,
    slug,
    gameId,
    format: format as TournamentFormat,
    description: description ?? null,
    prizePool: prizePool ?? null,
    rules: rules ?? null,
    bannerUrl: bannerUrl ?? null,
    startAt: startAt ? new Date(startAt) : null,
    maxTeams: maxTeams ? Number(maxTeams) : null,
    teamSize: teamSize ? Number(teamSize) : null,
    pointsConfig,
    tenantId: admin.id,
    createdById: admin.id,
    stages: defaultStages(format as TournamentFormat),
  });
  revalidatePath("/admin/tournaments");
  return NextResponse.json({ data: tournament }, { status: 201 });
}
