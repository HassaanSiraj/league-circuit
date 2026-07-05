import { DEFAULT_H2H_POINTS, type H2hPointsConfig } from "@/lib/formats";

// minimal shapes so this works with any Prisma include
interface ParticipantLike {
  tournamentTeamId: string;
  score: number;
  placement: number | null;
  points: number | null;
  isWinner: boolean;
}
interface MatchLike {
  status: string;
  winnerId: string | null;
  participants: ParticipantLike[];
}

export interface StandingRow {
  teamId: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  scoreFor: number;
  scoreAgainst: number;
  points: number;
  kills: number; // BR tiebreak (sum of participant.score)
  placements: number[]; // BR: for avg placement display
}

function row(teamId: string): StandingRow {
  return {
    teamId,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    scoreFor: 0,
    scoreAgainst: 0,
    points: 0,
    kills: 0,
    placements: [],
  };
}

// head-to-head league table (round robin / groups / swiss)
export function h2hStandings(matches: MatchLike[], teamIds: string[], config?: H2hPointsConfig | null): StandingRow[] {
  const cfg = config ?? DEFAULT_H2H_POINTS;
  const rows = new Map(teamIds.map((id) => [id, row(id)]));
  for (const m of matches) {
    if (m.status !== "COMPLETED" || m.participants.length !== 2) continue;
    const [a, b] = m.participants;
    for (const [me, other] of [
      [a, b],
      [b, a],
    ] as const) {
      const r = rows.get(me.tournamentTeamId);
      if (!r) continue;
      r.played++;
      r.scoreFor += me.score;
      r.scoreAgainst += other.score;
      if (m.winnerId === me.tournamentTeamId) {
        r.wins++;
        r.points += cfg.win;
      } else if (m.winnerId) {
        r.losses++;
        r.points += cfg.loss;
      } else {
        r.draws++;
        r.points += cfg.draw;
      }
    }
  }
  return [...rows.values()].sort(
    (x, y) =>
      y.points - x.points || y.scoreFor - y.scoreAgainst - (x.scoreFor - x.scoreAgainst) || y.scoreFor - x.scoreFor,
  );
}

// battle royale leaderboard (points already computed per participant at score entry)
export function brStandings(matches: MatchLike[], teamIds: string[]): StandingRow[] {
  const rows = new Map(teamIds.map((id) => [id, row(id)]));
  for (const m of matches) {
    if (m.status !== "COMPLETED") continue;
    for (const p of m.participants) {
      const r = rows.get(p.tournamentTeamId);
      if (!r) continue;
      r.played++;
      r.points += p.points ?? 0;
      r.kills += p.score;
      if (p.placement) r.placements.push(p.placement);
      if (p.placement === 1) r.wins++;
    }
  }
  return [...rows.values()].sort((x, y) => y.points - x.points || y.kills - x.kills || y.wins - x.wins);
}
