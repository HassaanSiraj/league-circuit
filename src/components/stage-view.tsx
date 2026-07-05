import { BracketView } from "@/components/bracket-view";
import { MatchRow } from "@/components/match-row";
import { StandingsTable, type StandingWithTeam } from "@/components/standings-table";
import { brStandings, h2hStandings } from "@/lib/standings";
import type { H2hPointsConfig } from "@/lib/formats";

export interface StageViewParticipant {
  slot: number;
  score: number;
  placement: number | null;
  points: number | null;
  isWinner: boolean;
  tournamentTeamId: string;
  team: { team: { name: string; tag: string | null } };
}

export interface StageViewMatch {
  id: string;
  name: string | null;
  round: number | null;
  position: number | null;
  bracket: string | null;
  groupId: string | null;
  status: string;
  scheduledAt: Date | null;
  bestOf: number;
  winnerId: string | null;
  participants: StageViewParticipant[];
}

export interface StageViewData {
  id: string;
  name: string;
  type: string;
  order: number;
  settings: unknown;
  groups: { id: string; name: string; teams: { tournamentTeamId: string }[] }[];
  matches: StageViewMatch[];
}

export interface TeamLookup {
  [tournamentTeamId: string]: { name: string; tag: string | null; logoUrl: string | null };
}

// read-only stage body: bracket / standings / groups / lobby list
export function StageView({
  stage,
  teamLookup,
  pointsConfig,
  linkBase,
  qualifyHighlight = 0,
}: {
  stage: StageViewData;
  teamLookup: TeamLookup;
  pointsConfig: unknown;
  linkBase: string;
  qualifyHighlight?: number;
}) {
  const isElim = stage.type === "SINGLE_ELIMINATION" || stage.type === "DOUBLE_ELIMINATION";
  const withTeam = (rows: ReturnType<typeof h2hStandings>): StandingWithTeam[] =>
    rows.map((r) => ({ ...r, team: teamLookup[r.teamId] ?? { name: "?", tag: null, logoUrl: null } }));

  if (stage.matches.length === 0) return <p className="text-sm text-muted-foreground">No matches yet.</p>;

  if (isElim) return <BracketView matches={stage.matches} linkBase={linkBase} />;

  if (stage.type === "LEADERBOARD") {
    return (
      <div className="space-y-4">
        <StandingsTable mode="br" rows={withTeam(brStandings(stage.matches, Object.keys(teamLookup)))} />
        <div className="stagger grid gap-2">
          {stage.matches.map((m) => (
            <MatchRow key={m.id} match={m} href={`${linkBase}/${m.id}`} />
          ))}
        </div>
      </div>
    );
  }

  if (stage.type === "GROUP") {
    const qualify = ((stage.settings ?? {}) as { qualify?: number }).qualify ?? 0;
    return (
      <div className="space-y-6">
        {stage.groups.map((g) => {
          const groupMatches = stage.matches.filter((m) => m.groupId === g.id);
          return (
            <div key={g.id} className="space-y-3">
              <h3 className="font-medium">{g.name}</h3>
              <StandingsTable
                mode="h2h"
                rows={withTeam(
                  h2hStandings(
                    groupMatches,
                    g.teams.map((t) => t.tournamentTeamId),
                    pointsConfig as H2hPointsConfig | null,
                  ),
                )}
                highlight={qualifyHighlight ? qualify : 0}
              />
              <div className="stagger grid gap-2">
                {groupMatches.map((m) => (
                  <MatchRow key={m.id} match={m} href={`${linkBase}/${m.id}`} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // ROUND_ROBIN / SWISS
  return (
    <div className="space-y-4">
      <StandingsTable
        mode="h2h"
        rows={withTeam(
          h2hStandings(
            stage.matches,
            [...new Set(stage.matches.flatMap((m) => m.participants.map((p) => p.tournamentTeamId)))],
            pointsConfig as H2hPointsConfig | null,
          ),
        )}
      />
      <div className="stagger grid gap-2">
        {stage.matches.map((m) => (
          <MatchRow key={m.id} match={m} href={`${linkBase}/${m.id}`} />
        ))}
      </div>
    </div>
  );
}
