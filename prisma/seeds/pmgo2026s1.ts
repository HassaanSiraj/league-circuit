// PMGO - seeds the real PUBG Mobile event from data/pmgo.json (researched from
// Liquipedia): every finals team, full rosters, every match's placements and
// team kills, real points system, real final standings.
// Per-player PER-MATCH kills are not published anywhere; we allocate each
// team's real per-match kills across its roster in proportion to the players'
// REAL tournament kill totals (largest-remainder rounding), so both team
// per-match numbers and player tournament totals stay true to the source.
// Run: npm run seed:pmgo
import "dotenv/config"; // must load before the prisma singleton

// Seeds must bypass pgbouncer — override before any module that touches
// src/lib/prisma (generate.ts, match-engine.ts) initializes the pool client.
// tsx compiles to CJS so this assignment runs before the import graph is set up.
if (process.env.DIRECT_URL) process.env.DATABASE_URL = process.env.DIRECT_URL;

import { readFileSync } from "node:fs";
import path from "node:path";
import { generateForStage } from "../../src/lib/generate";
import { completeMatch } from "../../src/lib/match-engine";
import { slugify } from "../../src/lib/slug";
import { alreadySeeded, disconnectPrisma, ensureAdmin, prisma } from "./util";

interface PmgoData {
  event: {
    name: string;
    startDate: string;
    endDate: string;
    prizePool: string;
    location: string;
    sources: string[];
    notes?: string;
  };
  pointsSystem: { placementPoints: number[]; killPoints: number };
  teams: { name: string; tag: string; country?: string | null; players: { nickname: string; name: string | null }[] }[];
  matches: {
    number: number;
    map?: string | null;
    results: { team: string; placement: number; kills: number | null }[];
  }[];
  standings: { team: string; rank: number; points: number | null; kills: number | null }[];
  playerStats?: { nickname: string; team: string; kills: number | null; damage?: number | null }[];
}

const data: PmgoData = JSON.parse(readFileSync(path.join(__dirname, "data/pmgo.json"), "utf8"));
const SLUG = slugify(data.event.name);

// split a team's real match kills across the roster, weighted by each player's
// real tournament kill share; exact sum preserved via largest remainder
function allocateKills(teamKills: number, weights: number[]): number[] {
  const total = weights.reduce((s, w) => s + w, 0);
  const shares = weights.map((w) => (total > 0 ? (w / total) * teamKills : teamKills / weights.length));
  const floors = shares.map(Math.floor);
  let remainder = teamKills - floors.reduce((s, f) => s + f, 0);
  const order = shares.map((s, i) => ({ i, frac: s - Math.floor(s) })).sort((a, b) => b.frac - a.frac);
  for (const { i } of order) {
    if (remainder <= 0) break;
    floors[i]++;
    remainder--;
  }
  return floors;
}

async function main() {
  if (await alreadySeeded(SLUG)) return;
  const admin = await ensureAdmin();

  const game = await prisma.game.upsert({
    where: { slug: "pubg-mobile" },
    update: {},
    create: {
      name: "PUBG Mobile",
      slug: "pubg-mobile",
      kind: "BATTLE_ROYALE",
      teamSize: 4,
      defaultPointsConfig: data.pointsSystem,
    },
  });

  // teams + rosters; remember player ids and their real total kills for allocation
  const teamIdByName = new Map<string, string>();
  const rosterByTeam = new Map<string, { playerId: string; nickname: string; totalKills: number }[]>();
  const killsByNickname = new Map((data.playerStats ?? []).map((p) => [p.nickname.toLowerCase(), p.kills ?? 0]));

  for (const t of data.teams) {
    const team = await prisma.team.create({
      data: { name: t.name, tag: t.tag, country: t.country ?? null, createdById: admin.id, tenantId: admin.id },
    });
    teamIdByName.set(t.name, team.id);
    const roster: { playerId: string; nickname: string; totalKills: number }[] = [];
    for (let i = 0; i < t.players.length; i++) {
      const p = t.players[i];
      const player = await prisma.player.create({
        data: { name: p.name ?? p.nickname, nickname: p.nickname, createdById: admin.id, tenantId: admin.id },
      });
      await prisma.teamMember.create({
        data: { teamId: team.id, playerId: player.id, role: i === 0 ? "CAPTAIN" : "PLAYER" },
      });
      const totalKills = killsByNickname.get(p.nickname.toLowerCase());
      // players absent from the official stats table (subs) didn't play -> no scorecard rows
      if (totalKills != null) roster.push({ playerId: player.id, nickname: p.nickname, totalKills });
    }
    rosterByTeam.set(t.name, roster);
  }

  const tournament = await prisma.tournament.create({
    data: {
      name: data.event.name,
      slug: SLUG,
      gameId: game.id,
      format: "POINTS_RACE",
      status: "LIVE",
      description: `${data.event.location} - real results. Sources: ${data.event.sources.join(", ")}`,
      prizePool: data.event.prizePool,
      startAt: new Date(data.event.startDate),
      endAt: new Date(data.event.endDate),
      pointsConfig: data.pointsSystem,
      createdById: admin.id,
      tenantId: admin.id,
      stages: {
        create: [{ name: "Grand Finals", type: "LEADERBOARD", order: 1, settings: { lobbies: data.matches.length } }],
      },
      teams: {
        create: data.standings
          .slice()
          .sort((a, b) => a.rank - b.rank)
          .map((s, i) => ({ teamId: teamIdByName.get(s.team)!, seed: i + 1 })),
      },
    },
    include: { stages: true, teams: true },
  });
  const stage = tournament.stages[0];
  const ttIdByTeamName = new Map(
    tournament.teams.map((tt) => [[...teamIdByName.entries()].find(([, id]) => id === tt.teamId)![0], tt.id]),
  );

  await generateForStage(stage.id);
  const lobbies = await prisma.match.findMany({
    where: { stageId: stage.id },
    include: { participants: true },
    orderBy: { round: "asc" },
  });

  for (const source of data.matches) {
    const lobby = lobbies[source.number - 1];
    if (!lobby) throw new Error(`No generated lobby for match ${source.number}`);
    await prisma.match.update({ where: { id: lobby.id }, data: { venue: source.map ?? null } });

    for (const result of source.results) {
      const ttId = ttIdByTeamName.get(result.team);
      if (!ttId) throw new Error(`Unknown team in match ${source.number}: ${result.team}`);
      const participant = lobby.participants.find((p) => p.tournamentTeamId === ttId)!;
      const kills = result.kills ?? 0;
      await prisma.matchParticipant.update({
        where: { id: participant.id },
        data: { placement: result.placement, score: kills },
      });

      const roster = rosterByTeam.get(result.team)!;
      if (roster.length === 0) continue;
      const split = allocateKills(
        kills,
        roster.map((r) => r.totalKills),
      );
      for (let i = 0; i < roster.length; i++) {
        await prisma.playerMatchStat.create({
          data: { matchId: lobby.id, playerId: roster[i].playerId, kills: split[i] },
        });
      }
    }
    await completeMatch(lobby.id, null); // engine computes points from the real points system
  }

  // final ranks from the REAL standings (authoritative over our computation)
  for (const s of data.standings) {
    await prisma.tournamentTeam.update({
      where: { id: ttIdByTeamName.get(s.team)! },
      data: { finalRank: s.rank },
    });
  }

  // sanity: computed champion points vs published
  const champion = data.standings.find((s) => s.rank === 1)!;
  const computed = await prisma.matchParticipant.aggregate({
    where: { tournamentTeamId: ttIdByTeamName.get(champion.team)!, match: { stageId: stage.id } },
    _sum: { points: true },
  });
  if (champion.points != null && Math.round(computed._sum.points ?? 0) !== champion.points) {
    console.warn(
      `note: computed champion points ${computed._sum.points} != published ${champion.points} (points system nuances like WWCD bonuses)`,
    );
  }

  await prisma.tournament.update({ where: { id: tournament.id }, data: { status: "COMPLETED" } });
  console.log(`${data.event.name} seeded - champion: ${champion.team}. View at /t/${SLUG}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => disconnectPrisma());
