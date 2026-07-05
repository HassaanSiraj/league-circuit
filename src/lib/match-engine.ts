import { prisma } from "@/lib/prisma";
import { brPoints, DEFAULT_BR_POINTS, type BrPointsConfig } from "@/lib/formats";

// Completing a match: set winner, compute BR points, push winner/loser into the
// next bracket matches, auto-resolve walkovers (byes), notify spectators.

export async function completeMatch(matchId: string, winnerId: string | null, note?: string) {
  const match = await prisma.match.findUniqueOrThrow({
    where: { id: matchId },
    include: { participants: true, stage: { include: { tournament: { include: { game: true } } } } },
  });
  const { stage } = match;
  const isBr = stage.type === "LEADERBOARD" || stage.tournament.game.kind !== "HEAD_TO_HEAD";

  // BR: winner = placement 1 unless explicitly set; points from config
  if (isBr && !winnerId) {
    winnerId = match.participants.find((p) => p.placement === 1)?.tournamentTeamId ?? null;
  }

  await prisma.$transaction([
    ...(isBr
      ? match.participants.map((p) => {
          const cfg = (stage.tournament.pointsConfig as unknown as BrPointsConfig) ?? DEFAULT_BR_POINTS;
          return prisma.matchParticipant.update({
            where: { id: p.id },
            data: { points: brPoints(cfg, p.placement, p.score), isWinner: p.tournamentTeamId === winnerId },
          });
        })
      : match.participants.map((p) =>
          prisma.matchParticipant.update({ where: { id: p.id }, data: { isWinner: p.tournamentTeamId === winnerId } }),
        )),
    prisma.match.update({
      where: { id: matchId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        winnerId,
        notes: note ?? match.notes,
      },
    }),
  ]);

  // bracket advancement (H2H only — BR lobbies don't feed brackets)
  if (winnerId && match.winnerNextMatchId && match.winnerNextSlot) {
    await fillSlot(match.winnerNextMatchId, match.winnerNextSlot, winnerId);
  }
  const loserId =
    match.participants.length === 2
      ? match.participants.find((p) => p.tournamentTeamId !== winnerId)?.tournamentTeamId
      : null;
  if (loserId && match.loserNextMatchId && match.loserNextSlot) {
    await fillSlot(match.loserNextMatchId, match.loserNextSlot, loserId);
  }
  for (const nextId of [match.winnerNextMatchId, match.loserNextMatchId]) {
    if (nextId) await resolveIfWalkover(nextId);
  }
}

async function fillSlot(matchId: string, slot: number, tournamentTeamId: string) {
  await prisma.matchParticipant.upsert({
    where: { matchId_slot: { matchId, slot } },
    update: { tournamentTeamId },
    create: { matchId, slot, tournamentTeamId },
  });
  const count = await prisma.matchParticipant.count({ where: { matchId } });
  if (count >= 2) {
    await prisma.match.updateMany({ where: { id: matchId, status: "PENDING" }, data: { status: "SCHEDULED" } });
  }
}

// a match whose feeders are all done but has <2 participants resolves itself
export async function resolveIfWalkover(matchId: string) {
  const match = await prisma.match.findUnique({ where: { id: matchId }, include: { participants: true } });
  if (!match || match.status === "COMPLETED" || match.status === "CANCELLED" || match.participants.length >= 2) return;
  const feeders = await prisma.match.findMany({
    where: { OR: [{ winnerNextMatchId: matchId }, { loserNextMatchId: matchId }] },
    select: { status: true },
  });
  if (feeders.length === 0 || feeders.some((f) => f.status !== "COMPLETED" && f.status !== "CANCELLED")) return;

  if (match.participants.length === 1) {
    await completeMatch(matchId, match.participants[0].tournamentTeamId, "Walkover");
  } else {
    await prisma.match.update({
      where: { id: matchId },
      data: { status: "CANCELLED", notes: "No participants (byes)" },
    });
    // let the cancellation ripple forward
    for (const nextId of [match.winnerNextMatchId, match.loserNextMatchId]) {
      if (nextId) await resolveIfWalkover(nextId);
    }
  }
}

// bye pass right after bracket generation: round-1 matches with a single team
export async function resolveInitialByes(stageId: string) {
  const candidates = await prisma.match.findMany({
    where: { stageId, round: 1, status: { in: ["PENDING", "SCHEDULED"] } },
    include: { participants: true },
  });
  for (const m of candidates) {
    if (m.participants.length === 1) {
      await completeMatch(m.id, m.participants[0].tournamentTeamId, "Bye");
    }
  }
}

export async function reopenMatch(matchId: string) {
  const match = await prisma.match.findUniqueOrThrow({
    where: { id: matchId },
    include: { participants: true, stage: { include: { tournament: true } } },
  });
  // pull advanced teams back out of downstream matches (only if those haven't been played)
  for (const [nextId, teamIds] of [
    [match.winnerNextMatchId, match.participants.map((p) => p.tournamentTeamId)],
    [match.loserNextMatchId, match.participants.map((p) => p.tournamentTeamId)],
  ] as const) {
    if (!nextId) continue;
    const next = await prisma.match.findUnique({ where: { id: nextId } });
    if (next && next.status !== "COMPLETED") {
      await prisma.matchParticipant.deleteMany({ where: { matchId: nextId, tournamentTeamId: { in: teamIds } } });
      await prisma.match.update({ where: { id: nextId }, data: { status: "PENDING" } });
    }
  }
  await prisma.match.update({
    where: { id: matchId },
    data: { status: "SCHEDULED", winnerId: null, completedAt: null },
  });
  await prisma.matchParticipant.updateMany({ where: { matchId }, data: { isWinner: false, points: null } });
}
