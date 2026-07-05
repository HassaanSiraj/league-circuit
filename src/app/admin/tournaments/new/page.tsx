import { prisma } from "@/lib/prisma";
import { NewTournamentForm } from "./new-tournament-form";

export default async function NewTournamentPage() {
  const games = await prisma.game.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, kind: true } });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New tournament</h1>
      {games.length === 0 ? (
        <p className="text-sm text-muted-foreground">Add a game first (or run `npm run seed`).</p>
      ) : (
        <NewTournamentForm games={games} />
      )}
    </div>
  );
}
