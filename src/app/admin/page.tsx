import Link from "next/link";
import { Gamepad2, Plus, Trophy, User, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getServerTranslation } from "@/lib/i18n";

export default async function AdminDashboard() {
  const admin = await requireAdmin();
  const { t } = await getServerTranslation();

  const [tournaments, teams, players, games, recent] = await Promise.all([
    prisma.tournament.count({ where: { createdById: admin.id } }),
    prisma.team.count({ where: { createdById: admin.id } }),
    prisma.player.count({ where: { createdById: admin.id } }),
    prisma.game.count(),
    prisma.tournament.findMany({
      where: { createdById: admin.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { game: true, _count: { select: { teams: true } } },
    }),
  ]);

  const stats = [
    { label: t("common.tournaments"), value: tournaments, icon: Trophy, href: "/admin/tournaments" },
    { label: t("common.teams"), value: teams, icon: Users, href: "/admin/teams" },
    { label: t("common.players"), value: players, icon: User, href: "/admin/players" },
    { label: t("common.games"), value: games, icon: Gamepad2, href: "/admin/games" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("common.dashboard")}</h1>
        <Button nativeButton={false} render={<Link href="/admin/tournaments/new" />}>
          <Plus className="size-4" /> {t("common.newTournament")}
        </Button>
      </div>

      <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href}>
            <Card className="card-lift">
              <CardContent className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="text-3xl font-semibold tabular-nums">{value}</p>
                </div>
                <Icon className="size-6 text-primary" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("common.recentTournaments")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2">
          {recent.length === 0 && <p className="text-sm text-muted-foreground">{t("common.emptyTournaments")}</p>}
          {recent.map((tItem) => (
            <Link
              key={tItem.id}
              href={`/admin/tournaments/${tItem.id}`}
              className="flex items-center justify-between rounded-md border px-4 py-3 text-sm transition-colors hover:border-primary"
            >
              <div>
                <p className="font-medium">{tItem.name}</p>
                <p className="text-xs text-muted-foreground">
                  {tItem.game.name} · {tItem._count.teams} {t("common.teams").toLowerCase()}
                </p>
              </div>
              <StatusBadge status={tItem.status} />
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
