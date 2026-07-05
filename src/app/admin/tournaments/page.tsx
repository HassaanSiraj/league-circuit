import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { EntityAvatar } from "@/components/entity-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getServerTranslation } from "@/lib/i18n";

export async function generateMetadata() {
  const { t } = await getServerTranslation();
  return { title: t("common.tournaments") };
}

const formatMap: Record<string, string> = {
  SINGLE_ELIMINATION: "landing.fmt1Name",
  DOUBLE_ELIMINATION: "landing.fmt2Name",
  ROUND_ROBIN: "landing.fmt3Name",
  SWISS: "landing.fmt4Name",
  GROUPS_KNOCKOUT: "landing.fmt5Name",
  LEADERBOARD: "landing.fmt6Name",
};

export default async function TournamentsPage() {
  const admin = await requireAdmin();
  const tournaments = await prisma.tournament.findMany({
    where: { createdById: admin.id },
    orderBy: { createdAt: "desc" },
    include: { game: true, _count: { select: { teams: true } } },
  });
  const { t } = await getServerTranslation();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("common.tournaments")}</h1>
        <Button nativeButton={false} render={<Link href="/admin/tournaments/new" />}>
          <Plus className="size-4" /> {t("common.newTournament")}
        </Button>
      </div>
      <Card>
        <CardContent className="grid gap-2">
          {tournaments.length === 0 && <p className="text-sm text-muted-foreground">{t("common.emptyTournaments")}</p>}
          {tournaments.map((tournament) => {
            const formatKey = formatMap[tournament.format];
            const localizedFormat = formatKey ? t(formatKey) : tournament.format.replace(/_/g, " ").toLowerCase();

            return (
              <Link
                key={tournament.id}
                href={`/admin/tournaments/${tournament.id}`}
                className="flex items-center justify-between rounded-md border px-4 py-3 text-sm transition-colors hover:border-primary"
              >
                <div className="flex items-center gap-3">
                  <EntityAvatar src={tournament.bannerUrl ?? tournament.game.iconUrl} name={tournament.name} />
                  <div>
                    <p className="font-medium">{tournament.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {tournament.game.name} · {localizedFormat} · {tournament._count.teams}{" "}
                      {t("common.teams").toLowerCase()}
                    </p>
                  </div>
                </div>
                <StatusBadge status={tournament.status} />
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
