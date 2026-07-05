import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";

export interface MatchRowData {
  id: string;
  name: string | null;
  round: number | null;
  status: string;
  scheduledAt: Date | null;
  bestOf: number;
  participants: {
    slot: number;
    score: number;
    placement: number | null;
    isWinner: boolean;
    team: { team: { name: string; tag: string | null } };
  }[];
}

// one row in a match list; handles both H2H (A vs B) and BR lobbies (N teams)
export function MatchRow({ match, href }: { match: MatchRowData; href: string }) {
  const bySlot = [...match.participants].sort((a, b) => a.slot - b.slot);
  const isH2h = bySlot.length <= 2;
  const label = match.name ?? (match.round ? `Round ${match.round}` : "Match");

  return (
    <Link
      href={href}
      className={cn(
        "card-lift flex items-center justify-between gap-4 rounded-lg border bg-card px-4 py-3 text-sm",
        match.status === "LIVE" && "glow-live border-destructive/50",
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">
          {label}
          {match.bestOf > 1 && ` · Bo${match.bestOf}`}
          {match.scheduledAt &&
            ` · ${match.scheduledAt.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}`}
        </p>
        {isH2h ? (
          <p className="mt-1 flex items-center gap-2">
            {[bySlot[0], bySlot[1]].map((p, i) => (
              <span key={i} className="flex items-center gap-2">
                {i === 1 && <span className="text-xs text-muted-foreground">vs</span>}
                <span
                  className={cn(
                    "truncate font-medium",
                    p?.isWinner && "text-chart-3",
                    !p && "italic text-muted-foreground",
                  )}
                >
                  {p ? p.team.team.name : "TBD"}
                </span>
                {p && (match.status === "LIVE" || match.status === "COMPLETED") && (
                  <span className={cn("font-heading tabular-nums", p.isWinner && "font-semibold text-chart-3")}>
                    {p.score}
                  </span>
                )}
              </span>
            ))}
          </p>
        ) : (
          <p className="mt-1 font-medium">{bySlot.length} teams</p>
        )}
      </div>
      <StatusBadge status={match.status} />
    </Link>
  );
}
