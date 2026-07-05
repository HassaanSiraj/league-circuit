import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { EntityAvatar } from "@/components/entity-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function TournamentsPage() {
  const tournaments = await prisma.tournament.findMany({
    orderBy: { createdAt: "desc" },
    include: { game: true, _count: { select: { teams: true } } },
  });
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Tournaments</h1>
        <Button nativeButton={false} render={<Link href="/admin/tournaments/new" />}>
          <Plus className="size-4" /> New tournament
        </Button>
      </div>
      <Card>
        <CardContent className="grid gap-2">
          {tournaments.length === 0 && <p className="text-sm text-muted-foreground">No tournaments yet.</p>}
          {tournaments.map((t) => (
            <Link
              key={t.id}
              href={`/admin/tournaments/${t.id}`}
              className="flex items-center justify-between rounded-md border px-4 py-3 text-sm transition-colors hover:border-primary"
            >
              <div className="flex items-center gap-3">
                <EntityAvatar src={t.bannerUrl ?? t.game.iconUrl} name={t.name} />
                <div>
                  <p className="font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.game.name} · {t.format.replace(/_/g, " ").toLowerCase()} · {t._count.teams} teams
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {t.visibility === "PRIVATE" && <Badge variant="outline">private</Badge>}
                <StatusBadge status={t.status} />
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
