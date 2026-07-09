import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Trash2, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { deleteTournament, registerTeam, setTournamentStatus, unregisterTeam } from "@/app/actions/tournaments";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ConfirmButton } from "@/components/confirm-button";
import { EntityAvatar } from "@/components/entity-avatar";
import { NativeSelect } from "@/components/native-select";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SeedInput } from "./seed-input";
import { SettingsForm } from "./settings-form";
import { StageCard, type StageData } from "./stage-card";
import { getServerTranslation } from "@/lib/i18n";

const NEXT_STATUS: Record<string, { to: "REGISTRATION" | "LIVE" | "COMPLETED"; label: string }[]> = {
  DRAFT: [{ to: "REGISTRATION", label: "Open registration" }],
  REGISTRATION: [{ to: "LIVE", label: "Go live" }],
  LIVE: [{ to: "COMPLETED", label: "Complete tournament" }],
  COMPLETED: [{ to: "LIVE", label: "Back to live" }],
};

const formatMap: Record<string, string> = {
  SINGLE_ELIMINATION: "landing.fmt1Name",
  DOUBLE_ELIMINATION: "landing.fmt2Name",
  ROUND_ROBIN: "landing.fmt3Name",
  SWISS: "landing.fmt4Name",
  GROUPS_KNOCKOUT: "landing.fmt5Name",
  LEADERBOARD: "landing.fmt6Name",
};

export default async function TournamentAdminPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const tournament = await prisma.tournament.findUnique({
    where: { id },
    include: {
      game: true,
      teams: { include: { team: true }, orderBy: [{ seed: { sort: "asc", nulls: "last" } }, { id: "asc" }] },
      stages: {
        orderBy: { order: "asc" },
        include: {
          groups: { include: { teams: true } },
          matches: {
            orderBy: [{ round: "asc" }, { position: "asc" }],
            include: { participants: { include: { team: { include: { team: true } } } } },
          },
        },
      },
    },
  });
  if (!tournament || tournament.createdById !== admin.id) notFound();

  const registeredTeamIds = tournament.teams.map((t) => t.teamId);
  const availableTeams = await prisma.team.findMany({
    where: { createdById: admin.id, id: { notIn: registeredTeamIds } },
    orderBy: { name: "asc" },
  });
  const teamLookup = Object.fromEntries(
    tournament.teams.map((tt) => [tt.id, { name: tt.team.name, tag: tt.team.tag, logoUrl: tt.team.logoUrl }]),
  );

  const { t } = await getServerTranslation();
  const formatKey = formatMap[tournament.format];
  const localizedFormat = formatKey ? t(formatKey) : tournament.format.replace(/_/g, " ").toLowerCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/admin/tournaments" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-5" />
          </Link>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-semibold">
              {tournament.name}
              <StatusBadge status={tournament.status} />
            </h1>
            <p className="text-sm text-muted-foreground">
              {tournament.game.name} · {localizedFormat} · {tournament.teams.length} {t("common.teams").toLowerCase()}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {(NEXT_STATUS[tournament.status] ?? []).map(({ to, label }) => {
            const statusLabels: Record<string, string> = {
              "Open registration": t("tournaments.statusActions.openRegistration"),
              "Go live": t("tournaments.statusActions.goLive"),
              "Complete tournament": t("tournaments.statusActions.completeTournament"),
              "Back to live": t("tournaments.statusActions.backToLive"),
            };
            return (
              <ConfirmButton key={to} size="sm" variant="outline" action={setTournamentStatus.bind(null, id, to)}>
                {statusLabels[label] || label}
              </ConfirmButton>
            );
          })}
          <Button
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<Link href={`/t/${tournament.slug}`} target="_blank" />}
          >
            <ExternalLink className="size-3.5" /> {t("tournaments.publicPage")}
          </Button>
          <ConfirmButton
            size="sm"
            variant="destructive"
            confirmText={t("tournaments.deleteConfirm", { name: tournament.name })}
            action={deleteTournament.bind(null, id)}
          >
            <Trash2 className="size-3.5" />
          </ConfirmButton>
        </div>
      </div>

      <Tabs defaultValue="stages">
        <TabsList>
          <TabsTrigger value="stages">{t("tournaments.stagesMatches")}</TabsTrigger>
          <TabsTrigger value="teams">
            {t("tournaments.teamsCountLabel", { count: tournament.teams.length })}
          </TabsTrigger>
          <TabsTrigger value="settings">{t("tournaments.settings")}</TabsTrigger>
        </TabsList>

        <TabsContent value="stages" className="space-y-6 pt-4">
          {tournament.stages.map((stage) => (
            <StageCard
              key={stage.id}
              stage={stage as unknown as StageData}
              tournamentId={id}
              allStages={tournament.stages}
              teamLookup={teamLookup}
              pointsConfig={tournament.pointsConfig}
            />
          ))}
        </TabsContent>

        <TabsContent value="teams" className="space-y-4 pt-4">
          <Card>
            <CardContent className="grid gap-2">
              {tournament.teams.map((tt) => (
                <div
                  key={tt.id}
                  className="flex items-center justify-between gap-3 rounded-md border px-4 py-2 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <SeedInput tournamentTeamId={tt.id} seed={tt.seed} />
                    <EntityAvatar src={tt.team.logoUrl} name={tt.team.name} />
                    <div>
                      <p className="font-medium">{tt.team.name}</p>
                      <p className="text-xs text-muted-foreground">{tt.status.toLowerCase()}</p>
                    </div>
                  </div>
                  <ConfirmButton
                    variant="ghost"
                    size="icon-sm"
                    confirmText={t("tournaments.removeTeamConfirm", { name: tt.team.name })}
                    action={unregisterTeam.bind(null, tt.id)}
                  >
                    <X className="size-4" />
                  </ConfirmButton>
                </div>
              ))}
              {tournament.teams.length === 0 && (
                <p className="text-sm text-muted-foreground">{t("tournaments.noTeamsRegistered")}</p>
              )}
              {availableTeams.length > 0 && (
                <ActionForm
                  action={registerTeam.bind(null, id)}
                  className="flex items-end gap-2 pt-2"
                  successMessage={t("tournaments.teamRegisteredSuccess")}
                >
                  <NativeSelect name="teamId" defaultValue="" className="flex-1">
                    <option value="" disabled>
                      {t("tournaments.registerSelectPlaceholder")}
                    </option>
                    {availableTeams.map((tItem) => (
                      <option key={tItem.id} value={tItem.id}>
                        {tItem.name}
                      </option>
                    ))}
                  </NativeSelect>
                  <SubmitButton size="sm" variant="outline">
                    {t("tournaments.registerButton")}
                  </SubmitButton>
                </ActionForm>
              )}
              <p className="text-xs text-muted-foreground">
                {t("tournaments.seedsNote")
                  .split("{{link}}")
                  .map((part, idx, arr) => (
                    <span key={idx}>
                      {part}
                      {idx < arr.length - 1 && (
                        <Link href="/admin/teams" className="underline">
                          {t("common.teams").toLowerCase()}
                        </Link>
                      )}
                    </span>
                  ))}
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="pt-4">
          <SettingsForm tournament={tournament} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
