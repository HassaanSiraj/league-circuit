import { prisma } from "@/lib/prisma";
import { NewTournamentForm } from "./new-tournament-form";
import { getServerTranslation } from "@/lib/i18n";

export async function generateMetadata() {
  const { t } = await getServerTranslation();
  return { title: t("common.newTournament") };
}

export default async function NewTournamentPage() {
  const games = await prisma.game.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, kind: true } });
  const { t } = await getServerTranslation();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t("common.newTournament")}</h1>
      {games.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("tournaments.addGameFirst")}</p>
      ) : (
        <NewTournamentForm games={games} />
      )}
    </div>
  );
}
