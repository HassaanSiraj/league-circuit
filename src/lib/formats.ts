// Pure pairing/bracket math - no DB access. Actions in src/app/actions/stages.ts
// turn these into Match rows.

export type Pair = [string, string]; // [teamA, teamB] tournamentTeamIds

// ---- round robin (circle method) ----

export function roundRobinRounds(teamIds: string[]): Pair[][] {
  const teams = [...teamIds];
  if (teams.length < 2) return [];
  if (teams.length % 2) teams.push("");
  const n = teams.length;
  const rounds: Pair[][] = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs: Pair[] = [];
    for (let i = 0; i < n / 2; i++) {
      const a = teams[i];
      const b = teams[n - 1 - i];
      if (a && b) pairs.push([a, b]);
    }
    rounds.push(pairs);
    teams.splice(1, 0, teams.pop()!);
  }
  return rounds;
}

// ---- elimination brackets ----

export function bracketSize(n: number) {
  return Math.pow(2, Math.ceil(Math.log2(Math.max(2, n))));
}

// seed numbers (1-based) in bracket-position order, e.g. size 8 -> [1,8,4,5,2,7,3,6]
export function seedOrder(size: number): number[] {
  let arr = [1];
  while (arr.length < size) {
    const next = arr.length * 2 + 1;
    arr = arr.flatMap((s) => [s, next - s]);
  }
  return arr;
}

export interface BracketMatch {
  key: string; // stable local key
  round: number;
  position: number;
  bracket: "UPPER" | "LOWER" | "GRAND_FINAL" | null;
  // initial participants by slot (1|2) for round 1; undefined = TBD/bye
  slots?: { slot: number; teamId: string }[];
  winnerNextKey?: string;
  winnerNextSlot?: number;
  loserNextKey?: string;
  loserNextSlot?: number;
}

// teamIds must be ordered by seed (best first)
export function singleElimination(teamIds: string[], withBracketSide = false): BracketMatch[] {
  const size = bracketSize(teamIds.length);
  const order = seedOrder(size);
  const rounds = Math.log2(size);
  const matches: BracketMatch[] = [];
  for (let r = 1; r <= rounds; r++) {
    const count = size / Math.pow(2, r);
    for (let p = 0; p < count; p++) {
      const m: BracketMatch = {
        key: `U${r}-${p}`,
        round: r,
        position: p,
        bracket: withBracketSide ? "UPPER" : null,
      };
      if (r < rounds) {
        m.winnerNextKey = `U${r + 1}-${Math.floor(p / 2)}`;
        m.winnerNextSlot = (p % 2) + 1;
      }
      if (r === 1) {
        m.slots = [];
        for (const slot of [1, 2]) {
          const seed = order[p * 2 + slot - 1];
          const teamId = teamIds[seed - 1];
          if (teamId) m.slots.push({ slot, teamId });
        }
      }
      matches.push(m);
    }
  }
  return matches;
}

export function doubleElimination(teamIds: string[]): BracketMatch[] {
  const size = bracketSize(teamIds.length);
  const k = Math.log2(size);
  const matches = singleElimination(teamIds, true);

  // lower bracket: rounds 1..2k-2, alternating minor (LB vs LB) and major (LB vs UB losers)
  for (let r = 1; r <= 2 * k - 2; r++) {
    const count = size / Math.pow(2, Math.ceil(r / 2) + 1);
    for (let p = 0; p < count; p++) {
      const m: BracketMatch = { key: `L${r}-${p}`, round: r, position: p, bracket: "LOWER" };
      if (r < 2 * k - 2) {
        const isMinor = r % 2 === 1;
        m.winnerNextKey = isMinor ? `L${r + 1}-${p}` : `L${r + 1}-${Math.floor(p / 2)}`;
        m.winnerNextSlot = isMinor ? 2 : (p % 2) + 1;
      } else {
        m.winnerNextKey = "GF";
        m.winnerNextSlot = 2;
      }
      matches.push(m);
    }
  }

  // wire UB losers into LB
  for (const m of matches) {
    if (m.bracket !== "UPPER") continue;
    if (m.round === 1) {
      // ponytail: straight mapping (no half-swap to avoid rematches); fine for club-level events
      m.loserNextKey = k === 1 ? "GF" : `L1-${Math.floor(m.position / 2)}`;
      m.loserNextSlot = k === 1 ? 2 : (m.position % 2) + 1;
    } else {
      m.loserNextKey = `L${2 * (m.round - 1)}-${m.position}`;
      m.loserNextSlot = 1;
    }
    if (m.round === k) {
      m.winnerNextKey = "GF";
      m.winnerNextSlot = 1;
    }
  }

  matches.push({ key: "GF", round: 2 * k - 1, position: 0, bracket: "GRAND_FINAL" });
  return matches;
}

// ---- swiss ----

// pair by current standing, avoiding rematches greedily
export function swissPairings(
  rankedTeamIds: string[], // best first
  played: Set<string>, // "idA|idB" sorted keys
): Pair[] {
  const pool = [...rankedTeamIds];
  const pairs: Pair[] = [];
  while (pool.length > 1) {
    const a = pool.shift()!;
    let idx = pool.findIndex((b) => !played.has(pairKey(a, b)));
    if (idx === -1) idx = 0; // everyone already played: allow rematch
    pairs.push([a, pool.splice(idx, 1)[0]]);
  }
  return pairs; // odd team out gets a bye (caller decides)
}

export function pairKey(a: string, b: string) {
  return [a, b].sort().join("|");
}

// ---- battle royale points ----

export interface BrPointsConfig {
  placementPoints: number[]; // index 0 = 1st place
  killPoints: number;
}

export const DEFAULT_BR_POINTS: BrPointsConfig = {
  placementPoints: [10, 6, 5, 4, 3, 2, 1, 1, 0, 0],
  killPoints: 1,
};

export function brPoints(config: BrPointsConfig, placement: number | null, kills: number) {
  const placePts = placement ? (config.placementPoints[placement - 1] ?? 0) : 0;
  return placePts + kills * config.killPoints;
}

export interface H2hPointsConfig {
  win: number;
  draw: number;
  loss: number;
}

export const DEFAULT_H2H_POINTS: H2hPointsConfig = { win: 3, draw: 1, loss: 0 };
