import Link from "next/link";
import { cn } from "@/lib/utils";

export interface BracketParticipantData {
  slot: number;
  score: number;
  isWinner: boolean;
  tournamentTeamId: string;
  team: { team: { name: string; tag: string | null } };
}
export interface BracketMatchData {
  id: string;
  name: string | null;
  round: number | null;
  position: number | null;
  bracket: string | null;
  status: string;
  participants: BracketParticipantData[];
}

function MatchCard({ match, href }: { match: BracketMatchData; href?: string }) {
  const bySlot = [...match.participants].sort((a, b) => a.slot - b.slot);
  const rows = [bySlot[0], bySlot[1]];
  const body = (
    <div
      className={cn(
        "w-52 shrink-0 divide-y rounded-md border bg-card text-sm",
        match.status === "LIVE" && "border-destructive/60",
        href && "transition-colors hover:border-primary",
      )}
    >
      {rows.map((p, i) => (
        <div key={i} className="flex items-center justify-between gap-2 px-3 py-1.5">
          <span
            className={cn(
              "truncate",
              p?.isWinner ? "font-semibold text-chart-3" : !p && "text-muted-foreground italic",
            )}
          >
            {p ? (p.team.team.tag ?? p.team.team.name) : "TBD"}
          </span>
          <span className={cn("tabular-nums", p?.isWinner && "font-semibold text-chart-3")}>{p ? p.score : "–"}</span>
        </div>
      ))}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

function Rounds({ matches, linkBase }: { matches: BracketMatchData[]; linkBase?: string }) {
  const rounds = [...new Set(matches.map((m) => m.round ?? 1))].sort((a, b) => a - b);
  return (
    <div className="flex gap-8">
      {rounds.map((r) => {
        const inRound = matches
          .filter((m) => (m.round ?? 1) === r)
          .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
        return (
          <div key={r} className="flex flex-col justify-around gap-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {inRound[0]?.name ?? `Round ${r}`}
            </p>
            {inRound.map((m) => (
              <MatchCard key={m.id} match={m} href={linkBase ? `${linkBase}/${m.id}` : undefined} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

// ponytail: columns without SVG connectors; add connector lines if users ask
export function BracketView({ matches, linkBase }: { matches: BracketMatchData[]; linkBase?: string }) {
  const upper = matches.filter((m) => m.bracket === "UPPER" || m.bracket === null);
  const lower = matches.filter((m) => m.bracket === "LOWER");
  const grandFinal = matches.filter((m) => m.bracket === "GRAND_FINAL");
  if (matches.length === 0) return <p className="text-sm text-muted-foreground">No bracket yet.</p>;

  return (
    <div className="space-y-8 overflow-x-auto pb-2">
      <div className="flex items-center gap-8">
        <Rounds matches={upper} linkBase={linkBase} />
        {grandFinal.length > 0 && (
          <div className="flex flex-col gap-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Grand Final</p>
            {grandFinal.map((m) => (
              <MatchCard key={m.id} match={m} href={linkBase ? `${linkBase}/${m.id}` : undefined} />
            ))}
          </div>
        )}
      </div>
      {lower.length > 0 && (
        <div>
          <p className="mb-3 text-sm font-medium">Lower Bracket</p>
          <Rounds matches={lower} linkBase={linkBase} />
        </div>
      )}
    </div>
  );
}
