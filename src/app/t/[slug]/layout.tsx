import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Trophy } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { tournamentSocketKey } from "@/lib/socket-crypto";
import { LiveRefresh } from "@/components/live-refresh";
import { ShareButton } from "@/components/share-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { getServerTranslation } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tournament = await prisma.tournament.findUnique({
    where: { slug },
    select: {
      name: true,
      description: true,
      format: true,
      prizePool: true,
      bannerUrl: true,
      game: { select: { name: true } },
      teams: {
        select: {
          team: {
            select: {
              name: true,
              tag: true,
            },
          },
        },
        take: 15,
      },
    },
  });
  if (!tournament) return {};

  const gameName = tournament.game.name;
  const formatNames: Record<string, string> = {
    SINGLE_ELIMINATION: "Single Elimination",
    DOUBLE_ELIMINATION: "Double Elimination",
    ROUND_ROBIN: "Round Robin",
    SWISS: "Swiss System",
    GROUPS_KNOCKOUT: "Groups + Knockout",
    POINTS_RACE: "Points Race",
    LEADERBOARD: "Leaderboard",
  };
  const formatName = formatNames[tournament.format] || tournament.format;

  const title = `${tournament.name} - ${gameName} Tournament`;

  const baseDesc = tournament.description
    ? `${tournament.description.slice(0, 150)}${tournament.description.length > 150 ? "..." : ""}`
    : `Follow brackets, standings, and live match scores for the ${tournament.name} tournament.`;

  const details = [];
  if (formatName) details.push(`Format: ${formatName}`);
  if (tournament.prizePool) details.push(`Prize: ${tournament.prizePool}`);
  const extraDesc = details.length > 0 ? ` [${details.join(" · ")}]` : "";
  const description = `${baseDesc}${extraDesc} Watch live stats, brackets, and standing updates.`;

  const teamNames = tournament.teams.map((t) => t.team.name);
  const teamTags = tournament.teams.map((t) => t.team.tag).filter(Boolean) as string[];

  return {
    title,
    description,
    keywords: [
      tournament.name,
      gameName,
      formatName,
      "esports",
      "tournament bracket",
      "live standings",
      "scores",
      "gaming",
      "online tournament",
      "free brackets",
      "first person shooter",
      "third person shooter",
      "FPS",
      "TPS",
      "battle royale",
      "MOBA",
      ...teamNames,
      ...teamTags,
    ],
    openGraph: {
      title,
      description,
      type: "website",
      images: tournament.bannerUrl
        ? [
            {
              url: tournament.bannerUrl,
              alt: title,
            },
          ]
        : [
            {
              url: "/og-image.jpg",
              width: 1200,
              height: 630,
              alt: title,
            },
          ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: tournament.bannerUrl ? [tournament.bannerUrl] : ["/og-image.jpg"],
    },
    alternates: {
      canonical: `/t/${slug}`,
    },
  };
}

const formatMap: Record<string, string> = {
  SINGLE_ELIMINATION: "landing.fmt1Name",
  DOUBLE_ELIMINATION: "landing.fmt2Name",
  ROUND_ROBIN: "landing.fmt3Name",
  SWISS: "landing.fmt4Name",
  GROUPS_KNOCKOUT: "landing.fmt5Name",
  LEADERBOARD: "landing.fmt6Name",
};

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

  const { t, locale } = await getServerTranslation();
  const formatKey = formatMap[tournament.format];
  const localizedFormat = formatKey ? t(formatKey) : tournament.format.replace(/_/g, " ").toLowerCase();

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
            <h1 className="flex items-center gap-2 font-mono text-xl font-semibold tracking-tight">
              {tournament.slug}
              <StatusBadge status={tournament.status} />
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {tournament.game.name} · {localizedFormat} · {tournament._count.teams} {t("common.teams").toLowerCase()}
              {tournament.startAt && ` · ${tournament.startAt.toLocaleDateString(locale, { dateStyle: "medium" })}`}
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
