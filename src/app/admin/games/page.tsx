import { Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteGame } from "@/app/actions/games";
import { ConfirmButton } from "@/components/confirm-button";
import { EntityAvatar } from "@/components/entity-avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { GameForm } from "./game-form";

const KIND_LABEL: Record<string, string> = {
  HEAD_TO_HEAD: "Head to head",
  BATTLE_ROYALE: "Battle royale",
  FREE_FOR_ALL: "Free for all",
};

export default async function GamesPage() {
  const games = await prisma.game.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { tournaments: true } } },
  });
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Games</h1>
        <GameForm />
      </div>
      <Card>
        <CardContent className="grid gap-2">
          {games.length === 0 && (
            <p className="text-sm text-muted-foreground">No games yet — add one, or run `npm run seed`.</p>
          )}
          {games.map((g) => (
            <div key={g.id} className="flex items-center justify-between rounded-md border px-4 py-2 text-sm">
              <div className="flex items-center gap-3">
                <EntityAvatar src={g.iconUrl} name={g.name} />
                <div>
                  <p className="font-medium">{g.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {KIND_LABEL[g.kind]}
                    {g.teamSize ? ` · ${g.teamSize}v${g.teamSize}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {g._count.tournaments > 0 && <Badge variant="secondary">{g._count.tournaments} tournaments</Badge>}
                <GameForm game={g} />
                <ConfirmButton
                  variant="ghost"
                  size="icon-sm"
                  confirmText={`Delete ${g.name}? This deletes its tournaments too.`}
                  action={deleteGame.bind(null, g.id)}
                >
                  <Trash2 className="size-4 text-destructive" />
                </ConfirmButton>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
