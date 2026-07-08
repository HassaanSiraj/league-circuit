import Link from "next/link";
import { Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { deleteTeam } from "@/app/actions/teams";
import { ConfirmButton } from "@/components/confirm-button";
import { EntityAvatar } from "@/components/entity-avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { TeamForm } from "./team-form";
import { getServerTranslation } from "@/lib/i18n";

export async function generateMetadata() {
  const { t } = await getServerTranslation();
  return { title: t("common.teams") };
}

export default async function TeamsPage() {
  const admin = await requireAdmin();
  const teams = await prisma.team.findMany({
    where: { createdById: admin.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { members: true, registrations: true } } },
  });
  const { t } = await getServerTranslation();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("common.teams")}</h1>
        <TeamForm />
      </div>
      <Card>
        <CardContent className="grid gap-2">
          {teams.length === 0 && <p className="text-sm text-muted-foreground">{t("teams.emptyTeams")}</p>}
          {teams.map((teamItem) => (
            <div key={teamItem.id} className="flex items-center justify-between rounded-md border px-4 py-2 text-sm">
              <Link href={`/admin/teams/${teamItem.id}`} className="flex flex-1 items-center gap-3">
                <EntityAvatar src={teamItem.logoUrl} name={teamItem.name} />
                <div>
                  <p className="font-medium">
                    {teamItem.name}
                    {teamItem.tag && <span className="ml-2 text-xs text-muted-foreground">[{teamItem.tag}]</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("teams.info", { players: teamItem._count.members, tournaments: teamItem._count.registrations })}
                  </p>
                </div>
              </Link>
              <div className="flex items-center gap-2">
                {teamItem.country && <Badge variant="outline">{teamItem.country}</Badge>}
                <TeamForm team={teamItem} />
                <ConfirmButton
                  variant="ghost"
                  size="icon-sm"
                  confirmText={t("teams.deleteConfirm", { name: teamItem.name })}
                  action={deleteTeam.bind(null, teamItem.id)}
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
