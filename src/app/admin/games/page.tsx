import { Trash2 } from "lucide-react";
import { deleteGame } from "@/app/actions/games";
import { ConfirmButton } from "@/components/confirm-button";
import { EntityAvatar } from "@/components/entity-avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { GameForm } from "./game-form";
import { getServerTranslation } from "@/lib/i18n";
import { listGames } from "@/lib/dal/games";
import { requireAdmin } from "@/lib/auth";

export async function generateMetadata() {
  const { t } = await getServerTranslation();
  return { title: t("common.games") };
}

const kindMap: Record<string, string> = {
  HEAD_TO_HEAD: "games.kindHeadToHead",
  BATTLE_ROYALE: "games.kindBattleRoyale",
  FREE_FOR_ALL: "games.kindFreeForAll",
};

export default async function GamesPage() {
  // Games are global — require admin session but not tenant-scoped
  await requireAdmin();
  const games = await listGames();
  const { t } = await getServerTranslation();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("common.games")}</h1>
        <GameForm />
      </div>
      <Card>
        <CardContent className="grid gap-2">
          {games.length === 0 && <p className="text-sm text-muted-foreground">{t("games.emptyGames")}</p>}
          {games.map((g) => (
            <div key={g.id} className="flex items-center justify-between rounded-md border px-4 py-2 text-sm">
              <div className="flex items-center gap-3">
                <EntityAvatar src={g.iconUrl} name={g.name} />
                <div>
                  <p className="font-medium">{g.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {t(kindMap[g.kind] || "games.kindHeadToHead")}
                    {g.teamSize ? ` · ${g.teamSize}v${g.teamSize}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {g._count.tournaments > 0 && (
                  <Badge variant="secondary">
                    {g._count.tournaments} {t("common.tournaments").toLowerCase()}
                  </Badge>
                )}
                <GameForm game={g} />
                <ConfirmButton
                  variant="ghost"
                  size="icon-sm"
                  confirmText={t("games.deleteConfirm", { name: g.name })}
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
