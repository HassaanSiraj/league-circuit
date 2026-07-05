import Link from "next/link";
import { Gamepad2, Plus, Trophy, User, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminDashboard() {
  const [tournaments, teams, players, games, recent] = await Promise.all([
    prisma.tournament.count(),
    prisma.team.count(),
    prisma.player.count(),
    prisma.game.count(),
    prisma.tournament.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { game: true, _count: { select: { teams: true } } },
    }),
  ]);

  const stats = [
    { label: "Tournaments", value: tournaments, icon: Trophy, href: "/admin/tournaments" },
    { label: "Teams", value: teams, icon: Users, href: "/admin/teams" },
    { label: "Players", value: players, icon: User, href: "/admin/players" },
    { label: "Games", value: games, icon: Gamepad2, href: "/admin/games" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Button nativeButton={false} render={<Link href="/admin/tournaments/new" />}>
          <Plus className="size-4" /> New tournament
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
          <CardTitle>Recent tournaments</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2">
          {recent.length === 0 && (
            <p className="text-sm text-muted-foreground">Nothing yet — create your first tournament.</p>
          )}
          {recent.map((t) => (
            <Link
              key={t.id}
              href={`/admin/tournaments/${t.id}`}
              className="flex items-center justify-between rounded-md border px-4 py-3 text-sm transition-colors hover:border-primary"
            >
              <div>
                <p className="font-medium">{t.name}</p>
                <p className="text-xs text-muted-foreground">
                  {t.game.name} · {t._count.teams} teams
                </p>
              </div>
              <StatusBadge status={t.status} />
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
