import { Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { deletePlayer } from "@/app/actions/players";
import { ConfirmButton } from "@/components/confirm-button";
import { EntityAvatar } from "@/components/entity-avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PlayerForm } from "./player-form";
import { getServerTranslation } from "@/lib/i18n";

export async function generateMetadata() {
  const { t } = await getServerTranslation();
  return { title: t("common.players") };
}

export default async function PlayersPage() {
  const admin = await requireAdmin();
  const players = await prisma.player.findMany({
    where: { createdById: admin.id },
    orderBy: { createdAt: "desc" },
    include: { memberships: { include: { team: true } } },
  });
  const { t } = await getServerTranslation();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("common.players")}</h1>
        <PlayerForm />
      </div>
      <Card>
        <CardContent className="grid gap-2">
          {players.length === 0 && <p className="text-sm text-muted-foreground">{t("players.emptyPlayers")}</p>}
          {players.map((playerItem) => (
            <div key={playerItem.id} className="flex items-center justify-between rounded-md border px-4 py-2 text-sm">
              <div className="flex items-center gap-3">
                <EntityAvatar src={playerItem.avatarUrl} name={playerItem.name} />
                <div>
                  <p className="font-medium">
                    {playerItem.name}
                    {playerItem.nickname && <span className="ml-2 text-xs text-primary">“{playerItem.nickname}”</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">{playerItem.country ?? "-"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {playerItem.memberships.map((m) => (
                  <Badge key={m.id} variant="secondary">
                    {m.team.name}
                  </Badge>
                ))}
                <PlayerForm player={playerItem} />
                <ConfirmButton
                  variant="ghost"
                  size="icon-sm"
                  confirmText={t("players.deleteConfirm", { name: playerItem.name })}
                  action={deletePlayer.bind(null, playerItem.id)}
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
