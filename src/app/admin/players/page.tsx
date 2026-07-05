import { Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deletePlayer } from "@/app/actions/players";
import { ConfirmButton } from "@/components/confirm-button";
import { EntityAvatar } from "@/components/entity-avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PlayerForm } from "./player-form";

export default async function PlayersPage() {
  const players = await prisma.player.findMany({
    orderBy: { createdAt: "desc" },
    include: { memberships: { include: { team: true } } },
  });
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Players</h1>
        <PlayerForm />
      </div>
      <Card>
        <CardContent className="grid gap-2">
          {players.length === 0 && <p className="text-sm text-muted-foreground">No players yet.</p>}
          {players.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-md border px-4 py-2 text-sm">
              <div className="flex items-center gap-3">
                <EntityAvatar src={p.avatarUrl} name={p.name} />
                <div>
                  <p className="font-medium">
                    {p.name}
                    {p.nickname && <span className="ml-2 text-xs text-primary">“{p.nickname}”</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">{p.country ?? "—"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {p.memberships.map((m) => (
                  <Badge key={m.id} variant="secondary">
                    {m.team.name}
                  </Badge>
                ))}
                <PlayerForm player={p} />
                <ConfirmButton
                  variant="ghost"
                  size="icon-sm"
                  confirmText={`Delete ${p.name}?`}
                  action={deletePlayer.bind(null, p.id)}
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
