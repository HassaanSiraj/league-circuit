import Link from "next/link";
import { Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteTeam } from "@/app/actions/teams";
import { ConfirmButton } from "@/components/confirm-button";
import { EntityAvatar } from "@/components/entity-avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { TeamForm } from "./team-form";

export default async function TeamsPage() {
  const teams = await prisma.team.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { members: true, registrations: true } } },
  });
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Teams</h1>
        <TeamForm />
      </div>
      <Card>
        <CardContent className="grid gap-2">
          {teams.length === 0 && <p className="text-sm text-muted-foreground">No teams yet.</p>}
          {teams.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-md border px-4 py-2 text-sm">
              <Link href={`/admin/teams/${t.id}`} className="flex flex-1 items-center gap-3">
                <EntityAvatar src={t.logoUrl} name={t.name} />
                <div>
                  <p className="font-medium">
                    {t.name}
                    {t.tag && <span className="ml-2 text-xs text-muted-foreground">[{t.tag}]</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t._count.members} players · {t._count.registrations} tournaments
                  </p>
                </div>
              </Link>
              <div className="flex items-center gap-2">
                {t.country && <Badge variant="outline">{t.country}</Badge>}
                <TeamForm team={t} />
                <ConfirmButton
                  variant="ghost"
                  size="icon-sm"
                  confirmText={`Delete ${t.name}?`}
                  action={deleteTeam.bind(null, t.id)}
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
