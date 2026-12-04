// End-to-end smoke test against a real Postgres: creates teams + tournaments,
// generates every format, scores matches, checks advancement and standings.
// Run: npx tsx scripts/smoke.ts  (needs DATABASE_URL; destructive-ish: creates rows)
import "dotenv/config";
import assert from "node:assert/strict";
import { prisma } from "../src/lib/prisma";
import { generateForStage, generateKnockoutFromGroups, generateNextSwissRound } from "../src/lib/generate";
import { completeMatch, reopenMatch } from "../src/lib/match-engine";
import { brStandings, h2hStandings } from "../src/lib/standings";

async function makeTeams(n: number, prefix: string) {
  const admin = await prisma.user.findFirstOrThrow();
  const ids: string[] = [];
  for (let i = 1; i <= n; i++) {
    const team = await prisma.team.create({
      data: {
        name: `${prefix} Team ${i}`,
        tag: `${prefix.slice(0, 2).toUpperCase()}${i}`,
        createdById: admin.id,
        tenantId: admin.id,
        members: {
          create: Array.from({ length: 2 }, (_, j) => ({
            role: j === 0 ? ("CAPTAIN" as const) : ("PLAYER" as const),
            player: {
              create: {
                name: `${prefix} P${i}-${j + 1}`,
                nickname: `${prefix}${i}x${j + 1}`,
                createdById: admin.id,
                tenantId: admin.id,
              },
            },
          })),
        },
      },
    });
    ids.push(team.id);
  }
  return ids;
}

async function makeTournament(name: string, gameSlug: string, format: string, stages: object[], teamIds: string[]) {
  const admin = await prisma.user.findFirstOrThrow();
  const game = await prisma.game.findUniqueOrThrow({ where: { slug: gameSlug } });
  const t = await prisma.tournament.create({
    data: {
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      gameId: game.id,
      format: format as never,
      status: "LIVE",
      createdById: admin.id,
      tenantId: admin.id,
      pointsConfig:
        game.kind === "BATTLE_ROYALE"
          ? { placementPoints: [10, 6, 5, 4, 3, 2, 1], killPoints: 1 }
          : { win: 3, draw: 1, loss: 0 },
      stages: { create: stages as never },
      teams: { create: teamIds.map((id, i) => ({ teamId: id, seed: i + 1 })) },
    },
  });
  const full = await prisma.tournament.findUniqueOrThrow({
    where: { id: t.id },
    include: { stages: { orderBy: { order: "asc" } }, teams: true },
  });
  return full;
}

async function main() {
  // --- 1. single elimination with byes (6 teams) + reopen ---
  {
    const teams = await makeTeams(6, "SE");
    const t = await makeTournament(
      "Smoke SE",
      "cs2",
      "SINGLE_ELIMINATION",
      [{ name: "Playoffs", type: "SINGLE_ELIMINATION", order: 1 }],
      teams,
    );
    const res = await generateForStage(t.stages[0].id);
    assert.deepEqual(res, { ok: true });

    // byes auto-resolved: seeds 1 & 2 sit in round 2 already
    const r2 = await prisma.match.findMany({
      where: { stageId: t.stages[0].id, round: 2 },
      include: { participants: true },
    });
    assert.equal(r2.flatMap((m) => m.participants).length, 2, "two byes advanced to round 2");

    // play everything until done
    for (let guard = 0; guard < 10; guard++) {
      const playable = await prisma.match.findMany({
        where: { stageId: t.stages[0].id, status: { in: ["SCHEDULED", "LIVE"] } },
        include: { participants: true },
      });
      if (playable.length === 0) break;
      for (const m of playable) {
        const [a, b] = m.participants;
        await prisma.matchParticipant.update({ where: { id: a.id }, data: { score: 16 } });
        await prisma.matchParticipant.update({ where: { id: b.id }, data: { score: 9 } });
        await completeMatch(m.id, a.tournamentTeamId);
      }
    }
    const final = await prisma.match.findFirstOrThrow({
      where: { stageId: t.stages[0].id, round: 3 },
      include: { participants: true },
    });
    assert.equal(final.status, "COMPLETED", "final completed");
    assert.ok(final.winnerId, "final has a winner");

    // reopen final: winner cleared
    await reopenMatch(final.id);
    const reopened = await prisma.match.findUniqueOrThrow({ where: { id: final.id } });
    assert.equal(reopened.status, "SCHEDULED");
    assert.equal(reopened.winnerId, null);
    console.log("✓ single elim (byes, advancement, reopen)");
  }

  // --- 2. double elimination (4 teams): everyone flows, GF fed by both sides ---
  {
    const teams = await makeTeams(4, "DE");
    const t = await makeTournament(
      "Smoke DE",
      "valorant",
      "DOUBLE_ELIMINATION",
      [{ name: "Playoffs", type: "DOUBLE_ELIMINATION", order: 1 }],
      teams,
    );
    const stageId = t.stages[0].id;
    assert.deepEqual(await generateForStage(stageId), { ok: true });
    for (let guard = 0; guard < 10; guard++) {
      const playable = await prisma.match.findMany({
        where: { stageId, status: { in: ["SCHEDULED", "LIVE"] } },
        include: { participants: true },
        orderBy: [{ round: "asc" }],
      });
      if (playable.length === 0) break;
      for (const m of playable) {
        if (m.participants.length < 2) continue;
        const [a, b] = m.participants;
        await prisma.matchParticipant.update({ where: { id: a.id }, data: { score: 2 } });
        await prisma.matchParticipant.update({ where: { id: b.id }, data: { score: 1 } });
        await completeMatch(m.id, a.tournamentTeamId);
      }
    }
    const gf = await prisma.match.findFirstOrThrow({
      where: { stageId, bracket: "GRAND_FINAL" },
      include: { participants: true },
    });
    assert.equal(gf.status, "COMPLETED", "grand final completed");
    assert.equal(gf.participants.length, 2, "GF had two teams");
    const all = await prisma.match.findMany({ where: { stageId } });
    assert.ok(
      all.every((m) => m.status === "COMPLETED"),
      "all DE matches resolved",
    );
    console.log("✓ double elim (lower bracket flow, grand final)");
  }

  // --- 3. groups + knockout (8 teams, 2 groups, top 2) ---
  {
    const teams = await makeTeams(8, "GK");
    const t = await makeTournament(
      "Smoke GK",
      "football",
      "GROUPS_KNOCKOUT",
      [
        { name: "Groups", type: "GROUP", order: 1, settings: { groups: 2, qualify: 2 } },
        { name: "Playoffs", type: "SINGLE_ELIMINATION", order: 2 },
      ],
      teams,
    );
    const [groupStage, koStage] = t.stages;
    assert.deepEqual(await generateForStage(groupStage.id), { ok: true });
    const groups = await prisma.group.findMany({ where: { stageId: groupStage.id }, include: { teams: true } });
    assert.equal(groups.length, 2);
    assert.ok(
      groups.every((g) => g.teams.length === 4),
      "4 teams per group",
    );

    // premature knockout build must fail
    const early = await generateKnockoutFromGroups(groupStage.id, koStage.id);
    assert.ok("error" in early, "knockout blocked while groups unfinished");

    const groupMatches = await prisma.match.findMany({
      where: { stageId: groupStage.id },
      include: { participants: true },
    });
    assert.equal(groupMatches.length, 12, "2 groups x C(4,2) matches");
    for (const m of groupMatches) {
      const [a, b] = m.participants;
      const aWins = a.slot === 1; // deterministic: slot1 always wins
      await prisma.matchParticipant.update({ where: { id: a.id }, data: { score: aWins ? 2 : 0 } });
      await prisma.matchParticipant.update({ where: { id: b.id }, data: { score: aWins ? 0 : 2 } });
      await completeMatch(m.id, aWins ? a.tournamentTeamId : b.tournamentTeamId);
    }
    assert.deepEqual(await generateKnockoutFromGroups(groupStage.id, koStage.id), { ok: true });
    const koMatches = await prisma.match.findMany({ where: { stageId: koStage.id }, include: { participants: true } });
    assert.equal(koMatches.filter((m) => m.round === 1).length, 2, "semifinals from 4 qualifiers");
    // standings math sanity (refetch: statuses changed after completion)
    const g0matches = await prisma.match.findMany({
      where: { stageId: groupStage.id, groupId: groups[0].id },
      include: { participants: true },
    });
    const standings = h2hStandings(
      g0matches,
      groups[0].teams.map((x) => x.tournamentTeamId),
      { win: 3, draw: 1, loss: 0 },
    );
    assert.equal(
      standings.reduce((s, r) => s + r.points, 0),
      18,
      "6 matches x 3 pts",
    );
    console.log("✓ groups + knockout (snake groups, qualify gate, cross-seeding)");
  }

  // --- 4. BR points race (5 teams, 2 lobbies) ---
  {
    const teams = await makeTeams(5, "BR");
    const t = await makeTournament(
      "Smoke BR",
      "pubg",
      "POINTS_RACE",
      [{ name: "Leaderboard", type: "LEADERBOARD", order: 1, settings: { lobbies: 2 } }],
      teams,
    );
    const stageId = t.stages[0].id;
    assert.deepEqual(await generateForStage(stageId), { ok: true });
    const lobbies = await prisma.match.findMany({
      where: { stageId },
      include: { participants: true },
      orderBy: { round: "asc" },
    });
    assert.equal(lobbies.length, 2);
    assert.equal(lobbies[0].participants.length, 5, "all teams in the lobby");

    for (const lobby of lobbies) {
      for (let i = 0; i < lobby.participants.length; i++) {
        const p = lobby.participants[i];
        await prisma.matchParticipant.update({ where: { id: p.id }, data: { placement: i + 1, score: 5 - i } });
      }
      await completeMatch(lobby.id, null);
    }
    const done = await prisma.match.findMany({ where: { stageId }, include: { participants: true } });
    const first = done[0].participants.find((p) => p.placement === 1)!;
    assert.equal(first.points, 10 + 5, "1st place: 10 placement + 5 kills");
    assert.ok(first.isWinner, "placement 1 marked winner");
    const table = brStandings(
      done,
      done[0].participants.map((p) => p.tournamentTeamId),
    );
    assert.equal(table[0].points, 30, "leader has 15 pts x 2 lobbies");
    assert.equal(table[0].kills, 10);
    console.log("✓ battle royale (lobbies, points calc, leaderboard)");
  }

  // --- 5. swiss (6 teams, 2 rounds) ---
  {
    const teams = await makeTeams(6, "SW");
    const t = await makeTournament(
      "Smoke SW",
      "dota-2",
      "SWISS",
      [{ name: "Swiss", type: "SWISS", order: 1, settings: { rounds: 2 } }],
      teams,
    );
    const stageId = t.stages[0].id;
    assert.deepEqual(await generateForStage(stageId), { ok: true });
    let round1 = await prisma.match.findMany({ where: { stageId, round: 1 }, include: { participants: true } });
    assert.equal(round1.length, 3);
    for (const m of round1) {
      await prisma.matchParticipant.update({ where: { id: m.participants[0].id }, data: { score: 1 } });
      await completeMatch(m.id, m.participants[0].tournamentTeamId);
    }
    assert.deepEqual(await generateNextSwissRound(stageId), { ok: true });
    const round2 = await prisma.match.findMany({ where: { stageId, round: 2 }, include: { participants: true } });
    assert.equal(round2.length, 3, "round 2 paired");
    // no rematches
    round1 = await prisma.match.findMany({ where: { stageId, round: 1 }, include: { participants: true } });
    const r1keys = new Set(
      round1.map((m) =>
        m.participants
          .map((p) => p.tournamentTeamId)
          .sort()
          .join("|"),
      ),
    );
    for (const m of round2) {
      assert.ok(
        !r1keys.has(
          m.participants
            .map((p) => p.tournamentTeamId)
            .sort()
            .join("|"),
        ),
        "no swiss rematch",
      );
    }
    console.log("✓ swiss (standings pairing, no rematches)");
  }

  console.log("\nAll smoke tests passed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
