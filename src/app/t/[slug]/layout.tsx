import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Trophy } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdmin, hasTournamentAccess } from "@/lib/auth";
import { tournamentSocketKey } from "@/lib/socket-crypto";
import { LiveRefresh } from "@/components/live-refresh";
import { ShareButton } from "@/components/share-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { PasswordGate } from "./password-gate";

export default async function PublicTournamentLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tournament = await prisma.tournament.findUnique({
    where: { slug },
    include: { game: true, _count: { select: { teams: true } } },
  });
  if (!tournament || tournament.status === "DRAFT") notFound();

  if (tournament.visibility === "PRIVATE") {
    const allowed = (await hasTournamentAccess(slug)) || (await getAdmin());
    if (!allowed) return <PasswordGate slug={slug} name={tournament.name} />;
  }

  return (
    <div className="flex-1">
      <LiveRefresh slug={slug} cipherKey={tournamentSocketKey(slug)} />
      <header className="border-b bg-card">
        {tournament.bannerUrl && (
          <div className="relative h-40 w-full sm:h-56">
            <Image src={tournament.bannerUrl} alt="" fill className="object-cover" priority />
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
          </div>
        )}
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-semibold">
              {tournament.name}
              <StatusBadge status={tournament.status} />
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {tournament.game.name} · {tournament.format.replace(/_/g, " ").toLowerCase()} · {tournament._count.teams}{" "}
              teams
              {tournament.startAt && ` · ${tournament.startAt.toLocaleDateString(undefined, { dateStyle: "medium" })}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {tournament.prizePool && (
              <Badge variant="outline" className="gap-1.5 text-sm">
                <Trophy className="size-3.5 text-chart-4" />
                {tournament.prizePool}
              </Badge>
            )}
            <ShareButton />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">{children}</main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        <Link href="/" className="inline-flex items-center gap-1.5 hover:text-foreground">
          Powered by <Logo className="gap-1 text-xs" markClassName="size-4" />
        </Link>
      </footer>
    </div>
  );
}
