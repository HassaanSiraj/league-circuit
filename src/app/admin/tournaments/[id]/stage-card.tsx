import { Hammer, ListPlus, Play, Trash2 } from "lucide-react";
import {
  addLobby,
  buildKnockoutFromGroups,
  clearStageMatches,
  generateStageMatches,
  nextSwissRound,
} from "@/app/actions/stages";
import { ConfirmButton } from "@/components/confirm-button";
import { StageView, type StageViewData, type TeamLookup } from "@/components/stage-view";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type StageData = StageViewData;

export function StageCard({
  stage,
  tournamentId,
  allStages,
  teamLookup,
  pointsConfig,
}: {
  stage: StageData;
  tournamentId: string;
  allStages: { id: string; type: string; order: number }[];
  teamLookup: TeamLookup;
  pointsConfig: unknown;
}) {
  const isElim = stage.type === "SINGLE_ELIMINATION" || stage.type === "DOUBLE_ELIMINATION";
  const hasMatches = stage.matches.length > 0;
  const groupStage = allStages.find((s) => s.type === "GROUP" && s.order < stage.order);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            {stage.name}
            <Badge variant="outline">{stage.type.replace(/_/g, " ").toLowerCase()}</Badge>
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            {!hasMatches && (
              <ConfirmButton size="sm" action={generateStageMatches.bind(null, stage.id)}>
                <Play className="size-3.5" /> Generate matches
              </ConfirmButton>
            )}
            {!hasMatches && isElim && groupStage && (
              <ConfirmButton
                size="sm"
                variant="outline"
                action={buildKnockoutFromGroups.bind(null, groupStage.id, stage.id)}
              >
                <Hammer className="size-3.5" /> Build from group results
              </ConfirmButton>
            )}
            {hasMatches && stage.type === "SWISS" && (
              <ConfirmButton size="sm" variant="outline" action={nextSwissRound.bind(null, stage.id)}>
                <ListPlus className="size-3.5" /> Next round
              </ConfirmButton>
            )}
            {hasMatches && stage.type === "LEADERBOARD" && (
              <ConfirmButton size="sm" variant="outline" action={addLobby.bind(null, stage.id)}>
                <ListPlus className="size-3.5" /> Add lobby
              </ConfirmButton>
            )}
            {hasMatches && (
              <ConfirmButton
                size="sm"
                variant="ghost"
                confirmText="Delete all matches in this stage (scores included)?"
                action={clearStageMatches.bind(null, stage.id)}
              >
                <Trash2 className="size-3.5 text-destructive" />
              </ConfirmButton>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <StageView
          stage={stage}
          teamLookup={teamLookup}
          pointsConfig={pointsConfig}
          linkBase={`/admin/tournaments/${tournamentId}/matches`}
        />
      </CardContent>
    </Card>
  );
}
